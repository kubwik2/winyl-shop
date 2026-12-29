import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';
import { pool, query } from '../src/config/db.js';

describe('Winyl Shop Backend API — testy integracyjne', () => {
  const uniqueSuffix = Date.now();
  const testUserData = {
    username: `tester_${uniqueSuffix}`,
    email: `tester_${uniqueSuffix}@example.com`,
    password: 'Password123!',
  };

  let adminToken;
  let userToken;
  let userRefreshToken;
  let testUserId;
  let testProductId;
  let createdReviewId;
  let createdOrderId;
  let foreignReviewId;
  let foreignOrderId;

  before(async () => {
    // 1. Zaloguj się jako zasiedowany administrator (kuba)
    const adminLogin = await request(app)
      .post('/api/auth/login')
      .send({ username: 'kuba', password: 'Admin123!' });

    assert.equal(adminLogin.status, 200, 'Admin kuba musi móc się zalogować (uruchom najpierw npm run db:seed)');
    adminToken = adminLogin.body.accessToken;

    // 2. Utwórz tymczasową płytę testową (stock: 5), żeby nie zmieniać danych sklepu
    const createProductRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: `Test Album ${uniqueSuffix}`,
        artist: 'Test Artist',
        genre: 'Rock',
        year: 2024,
        description: 'Tymczasowa płyta utworzona wyłącznie na potrzeby testów automatycznych.',
        features: { rpm: 33, format: '1xLP' },
        price: 100,
        stock: 5,
        cover: '/covers/test.jpg',
        featured: false,
      });

    assert.equal(createProductRes.status, 201);
    testProductId = createProductRes.body.id;

    // 3. Pobierz przykładowe cudze ID opinii i zamówienia do testów uprawnień 403
    const existingReview = await query('SELECT id FROM reviews LIMIT 1');
    foreignReviewId = existingReview.rows[0]?.id ?? null;

    const existingOrder = await query('SELECT id FROM orders LIMIT 1');
    foreignOrderId = existingOrder.rows[0]?.id ?? null;
  });

  after(async () => {
    // Sprzątanie po testach — usuwamy tymczasowego użytkownika i tymczasową płytę
    if (testUserId) {
      await query('DELETE FROM users WHERE id = $1', [testUserId]);
    }
    if (testProductId) {
      await query('DELETE FROM products WHERE id = $1', [testProductId]);
    }
    await pool.end();
  });

  describe('1. Healthcheck i obsługa 404', () => {
    it('GET /api/health zwraca status ok i czas z PostgreSQL', async () => {
      const res = await request(app).get('/api/health');
      assert.equal(res.status, 200);
      assert.equal(res.body.status, 'ok');
      assert.ok(res.body.dbTime);
    });

    it('Nieistniejąca ścieżka zwraca 404 JSON', async () => {
      const res = await request(app).get('/api/nie-istnieje');
      assert.equal(res.status, 404);
      assert.ok(res.body.error);
    });
  });

  describe('2. Katalog produktów (/api/products)', () => {
    it('GET /api/products zwraca listę płyt z ceną jako number', async () => {
      const res = await request(app).get('/api/products');
      assert.equal(res.status, 200);
      assert.ok(Array.isArray(res.body));
      assert.ok(res.body.length > 0);
      assert.equal(typeof res.body[0].price, 'number');
    });

    it('GET /api/products?search=... filtruje po nazwie/artyście', async () => {
      const res = await request(app).get(`/api/products?search=${uniqueSuffix}`);
      assert.equal(res.status, 200);
      assert.equal(res.body.length, 1);
      assert.equal(res.body[0].id, testProductId);
    });

    it('GET /api/products/genres zwraca tablicę gatunków', async () => {
      const res = await request(app).get('/api/products/genres');
      assert.equal(res.status, 200);
      assert.ok(Array.isArray(res.body));
      assert.ok(res.body.includes('Rock'));
    });

    it('GET /api/products/:id zwraca szczegóły płyty, a błędne ID zwraca 400/404', async () => {
      const ok = await request(app).get(`/api/products/${testProductId}`);
      assert.equal(ok.status, 200);
      assert.equal(ok.body.id, testProductId);

      const badId = await request(app).get('/api/products/abc');
      assert.equal(badId.status, 400);

      const notFound = await request(app).get('/api/products/999999');
      assert.equal(notFound.status, 404);
    });
  });

  describe('3. Autoryzacja JWT + Refresh Token (/api/auth)', () => {
    it('POST /api/auth/register tworzy nowego użytkownika (201) i blokuje duplikat (409)', async () => {
      const res = await request(app).post('/api/auth/register').send(testUserData);
      assert.equal(res.status, 201);
      assert.equal(res.body.user.username, testUserData.username);
      assert.equal(res.body.user.role, 'user');
      assert.ok(res.body.accessToken);
      assert.ok(res.body.refreshToken);

      testUserId = res.body.user.id;
      userToken = res.body.accessToken;
      userRefreshToken = res.body.refreshToken;

      const duplicate = await request(app).post('/api/auth/register').send(testUserData);
      assert.equal(duplicate.status, 409);
    });

    it('POST /api/auth/refresh rotuje refresh token i odrzuca ponownie użyty stary token', async () => {
      const oldRefresh = userRefreshToken;

      const refreshRes = await request(app)
        .post('/api/auth/refresh')
        .send({ refreshToken: oldRefresh });

      assert.equal(refreshRes.status, 200);
      assert.ok(refreshRes.body.accessToken);
      assert.ok(refreshRes.body.refreshToken);
      assert.notEqual(refreshRes.body.refreshToken, oldRefresh);

      userToken = refreshRes.body.accessToken;
      userRefreshToken = refreshRes.body.refreshToken;

      // Stary token powinien zostać już usunięty z bazy
      const reuseRes = await request(app)
        .post('/api/auth/refresh')
        .send({ refreshToken: oldRefresh });
      assert.equal(reuseRes.status, 401);
    });

    it('POST /api/auth/logout unieważnia refresh token, a ponowny login wydaje nowy', async () => {
      const logoutRes = await request(app)
        .post('/api/auth/logout')
        .send({ refreshToken: userRefreshToken });
      assert.equal(logoutRes.status, 200);

      const afterLogout = await request(app)
        .post('/api/auth/refresh')
        .send({ refreshToken: userRefreshToken });
      assert.equal(afterLogout.status, 401);

      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({ username: testUserData.username, password: testUserData.password });
      assert.equal(loginRes.status, 200);
      userToken = loginRes.body.accessToken;
      userRefreshToken = loginRes.body.refreshToken;
    });
  });

  describe('4. Użytkownicy i uprawnienia RBAC (/api/users, /api/products admin)', () => {
    it('GET /api/users/me wymaga tokena (401) i zwraca profil zalogowanego (200)', async () => {
      const noAuth = await request(app).get('/api/users/me');
      assert.equal(noAuth.status, 401);

      const meRes = await request(app)
        .get('/api/users/me')
        .set('Authorization', `Bearer ${userToken}`);
      assert.equal(meRes.status, 200);
      assert.equal(meRes.body.id, testUserId);
    });

    it('Endpointy administratora zwracają 403 dla zwykłego użytkownika i 200 dla admina', async () => {
      const userAttempt = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${userToken}`);
      assert.equal(userAttempt.status, 403);

      const userCreateProduct = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ title: 'Blocked', artist: 'X', year: 2020, description: 'X', price: 50 });
      assert.equal(userCreateProduct.status, 403);

      const adminAttempt = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${adminToken}`);
      assert.equal(adminAttempt.status, 200);
      assert.ok(Array.isArray(adminAttempt.body));
    });
  });

  describe('5. Opinie o produktach (/api/products/:id/reviews, /api/reviews)', () => {
    it('Dodaje opinię (201), blokuje drugą od tego samego usera (409) i pozwala edytować własną (200)', async () => {
      const addRes = await request(app)
        .post(`/api/products/${testProductId}/reviews`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          email: testUserData.email,
          rating: 5,
          text: 'Świetna płyta testowa!',
        });

      assert.equal(addRes.status, 201);
      assert.equal(addRes.body.author, testUserData.username);
      createdReviewId = addRes.body.id;

      const dupRes = await request(app)
        .post(`/api/products/${testProductId}/reviews`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          email: testUserData.email,
          rating: 4,
          text: 'Próba dodania drugiej opinii.',
        });
      assert.equal(dupRes.status, 409);

      const editRes = await request(app)
        .put(`/api/reviews/${createdReviewId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ rating: 4, text: 'Zaktualizowana opinia!' });
      assert.equal(editRes.status, 200);
      assert.equal(editRes.body.rating, 4);
    });

    it('Zwykły użytkownik nie może usunąć cudzej opinii (403), ale admin może usunąć każdą (200)', async () => {
      if (foreignReviewId) {
        const forbidden = await request(app)
          .delete(`/api/reviews/${foreignReviewId}`)
          .set('Authorization', `Bearer ${userToken}`);
        assert.equal(forbidden.status, 403);
      }

      const adminDelete = await request(app)
        .delete(`/api/reviews/${createdReviewId}`)
        .set('Authorization', `Bearer ${adminToken}`);
      assert.equal(adminDelete.status, 200);
    });
  });

  describe('6. Koszyk i zamówienia z transakcją SQL (/api/cart, /api/orders)', () => {
    it('GET /api/cart bez tokena zwraca 401', async () => {
      const res = await request(app).get('/api/cart');
      assert.equal(res.status, 401);
    });

    it('Dodaje do koszyka, pilnuje stanu magazynowego i realizuje zamówienie w transakcji', async () => {
      // Dodaj 2 szt. (z 5 dostępnych)
      const addRes = await request(app)
        .post('/api/cart/items')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ productId: testProductId, quantity: 2 });
      assert.equal(addRes.status, 201);
      assert.equal(addRes.body.totalItems, 2);
      assert.equal(addRes.body.totalPrice, 200);

      // Próba dodania ponad stan magazynowy (2 + 4 > 5) -> 400
      const exceedRes = await request(app)
        .post('/api/cart/items')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ productId: testProductId, quantity: 4 });
      assert.equal(exceedRes.status, 400);

      // Złożenie zamówienia -> 201
      const orderRes = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${userToken}`);
      assert.equal(orderRes.status, 201);
      assert.equal(orderRes.body.status, 'Złożone');
      assert.equal(orderRes.body.totalPrice, 200);
      assert.equal(orderRes.body.items.length, 1);
      createdOrderId = orderRes.body.id;

      // Koszyk powinien być teraz pusty
      const cartAfter = await request(app)
        .get('/api/cart')
        .set('Authorization', `Bearer ${userToken}`);
      assert.equal(cartAfter.status, 200);
      assert.equal(cartAfter.body.items.length, 0);

      // Stan magazynowy płyty powinien spaść z 5 na 3
      const productAfter = await request(app).get(`/api/products/${testProductId}`);
      assert.equal(productAfter.status, 200);
      assert.equal(productAfter.body.stock, 3);
    });

    it('Historia i szczegóły zamówienia działają, cudze zamówienie daje 403, a admin zmienia status', async () => {
      const historyRes = await request(app)
        .get('/api/orders')
        .set('Authorization', `Bearer ${userToken}`);
      assert.equal(historyRes.status, 200);
      assert.equal(historyRes.body.length, 1);
      assert.equal(historyRes.body[0].id, createdOrderId);

      const detailsRes = await request(app)
        .get(`/api/orders/${createdOrderId}`)
        .set('Authorization', `Bearer ${userToken}`);
      assert.equal(detailsRes.status, 200);
      assert.equal(detailsRes.body.items[0].quantity, 2);

      if (foreignOrderId && foreignOrderId !== createdOrderId) {
        const forbiddenOrder = await request(app)
          .get(`/api/orders/${foreignOrderId}`)
          .set('Authorization', `Bearer ${userToken}`);
        assert.equal(forbiddenOrder.status, 403);
      }

      const statusRes = await request(app)
        .patch(`/api/orders/${createdOrderId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'Wysłane' });
      assert.equal(statusRes.status, 200);
      assert.equal(statusRes.body.status, 'Wysłane');
    });
  });
});
