# Winyl Shop — Sklep internetowy z płytami winylowymi

[![CI](https://github.com/kubwik2/winyl-shop/actions/workflows/ci.yml/badge.svg)](https://github.com/kubwik2/winyl-shop/actions/workflows/ci.yml)

Full-stackowa aplikacja e-commerce umożliwiająca przeglądanie katalogu płyt winylowych, zarządzanie koszykiem, składanie zamówień, wystawianie opinii oraz administrację sklepem. Projekt zrealizowany w architekturze **React (Vite) + Node.js (Express) + PostgreSQL** z autoryzacją **JWT + Refresh Token**.

---

## Spis treści

1. [Funkcjonalności](#funkcjonalności)
2. [Technologie i biblioteki](#technologie-i-biblioteki)
3. [Autorzy i podział obowiązków](#autorzy-i-podział-obowiązków)
4. [Struktura projektu](#struktura-projektu)
5. [Uruchomienie projektu (Setup)](#uruchomienie-projektu-setup)
6. [Konta testowe](#konta-testowe)
7. [Architektura bazy danych](#architektura-bazy-danych)
8. [Dokumentacja API (Postman)](#dokumentacja-api-postman)
9. [Testy automatyczne i CI](#testy-automatyczne-i-ci)

---

## Funkcjonalności

### Katalog i przeglądanie produktów
- **Strona główna (`/`)** z wyróżnioną płytą (*Featured Album*) oraz responsywną siatką 20 płyt winylowych.
- **Wyszukiwanie i filtrowanie**: wyszukiwarka po tytule i artyście (z `useDebounce`), filtrowanie po gatunku muzycznym oraz sortowanie (cena rosnąco/malejąco, rok wydania malejąco, ostatnio dodane).
- **Tryb podglądu offline**: w razie braku połączenia z backendem aplikacja wyświetla lokalny katalog przykładowy z informacją dla użytkownika.
- **Strona szczegółów płyty (`/products/:id`)**: pełny opis, okładka, cena, dostępny stan magazynowy, parametry techniczne (format, prędkość RPM, kolor winylu, wytwórnia), rozwijana lista utworów, wybór ilości z walidacją stanu magazynowego oraz przycisk dodania do koszyka.

### Autoryzacja, sesja i role (RBAC)
- **Rejestracja (`/register`) i logowanie (`/login`)** na podstawie nazwy użytkownika lub adresu e-mail z walidacją formularzy (komponenty Material UI `TextField`).
- **JWT + Refresh Token z rotacją**: krótkotrwały `accessToken` (`15m`) oraz długotrwały `refreshToken` (`7d`, przechowywany jako hash SHA-256 w bazie). Klient HTTP (`frontend/src/api/client.js`) automatycznie odświeża wygasły token przy odpowiedzi `401` i ponawia przerwane żądanie.
- **Ochrona tras (`ProtectedRoutes`)**: próba wejścia niezalogowanego użytkownika do `/cart`, `/profile`, `/orders/:id` lub `/admin` powoduje automatyczne przekierowanie do `/login` z zapamiętaniem docelowej ścieżki powrotu.
- **Dwa poziomy uprawnień (`user` i `admin`)**:
  - `user` — zarządzanie własnym koszykiem, składanie i przegląd własnych zamówień, dodawanie oraz edycja/usuwanie własnych opinii.
  - `admin` — dostęp do panelu `/admin` (podgląd wszystkich zamówień klientów), usuwanie dowolnych opinii oraz pełne API administracyjne (CRUD produktów, zmiana ról użytkowników, zmiana statusu zamówień).

### Opinie o produktach
- Formularz opinii z oceną gwiazdkową (**Material UI `Rating`**), polem e-mail i treścią opinii oraz pełną walidacją po stronie frontendu i backendu.
- **Reguła maksymalnie 1 opinii na użytkownika i produkt** (wymuszana przez constraint `UNIQUE (user_id, product_id)` w PostgreSQL — próba duplikatu zwraca `409 Conflict`).
- Autor może edytować i usuwać swoją opinię; administrator może usuwać dowolne opinie w ramach moderacji.

### Koszyk i zamówienia
- **Koszyk (`/cart`)** zapisywany w bazie danych (przypisany do konta): dodawanie płyt, zmiana ilości z kontrolą `stock`, usuwanie pojedynczych pozycji, czyszczenie koszyka oraz automatyczne przeliczanie sum cząstkowych i wartości całkowitej.
- **Transakcyjne składanie zamówień (`POST /api/orders`)**: realizowane w jednej transakcji SQL (`BEGIN ... COMMIT` z blokadą `FOR UPDATE`), która weryfikuje stan magazynowy, tworzy zamówienie z historycznymi cenami jednostkowymi (`unit_price`), pomniejsza `stock` płyt i opróżnia koszyk.
- **Historia zamówień (`/profile`) i szczegóły zamówienia (`/orders/:id`)**: pełna lista złożonych zamówień ze statusem (`Złożone`, `Opłacone`, `Wysłane`, `Dostarczone`, `Anulowane`), datą oraz rozbiciem na poszczególne płyty.

---

## Technologie i biblioteki

### Frontend (`frontend/`)
| Technologia / Biblioteka | Wersja | Zastosowanie |
| :--- | :--- | :--- |
| **React** (`react`, `react-dom`) | `^19.3.1` | Warstwa UI i komponenty SPA |
| **Vite** (`vite`, `@vitejs/plugin-react`) | `^8.4.4` | Szybki bundler i serwer deweloperski |
| **React Router DOM** (`react-router-dom`) | `^7.18.8` | Routing podstron oraz ochrona tras (`ProtectedRoutes`) |
| **Material UI (MUI)** (`@mui/material`, `@emotion/react`, `@emotion/styled`) | `^9.6.0` | Biblioteka komponentów UI (`Rating`, `TextField`) |
| **CSS3** (`style.css`) | — | Autorskie stylowanie, responsywny layout (RWD) |

### Backend i baza danych (`backend/`)
| Technologia / Biblioteka | Wersja | Zastosowanie |
| :--- | :--- | :--- |
| **Node.js** (ES Modules) | `22+` | Środowisko uruchomieniowe serwera |
| **Express** (`express`) | `^4.21.2` | Framework REST API i obsługa middleware |
| **PostgreSQL** (`pg`) | `^8.13.1` | Relacyjna baza danych, migracje SQL, transakcje |
| **JSON Web Token** (`jsonwebtoken`) | `^9.0.3` | Podpisywanie i weryfikacja `accessToken` oraz `refreshToken` |
| **bcryptjs** (`bcryptjs`) | `^3.0.3` | Bezpieczne haszowanie haseł użytkowników |
| **CORS** (`cors`) & **dotenv** (`dotenv`) | `^2.8.5` / `^16.4.7` | Konfiguracja CORS i zmiennych środowiskowych |
| **Supertest** (`supertest`) & `node:test` | `^7.3.2` | Automatyczne testy integracyjne API |
| **Nodemon** (`nodemon`) | `^3.1.9` | Automatyczny restart serwera w trybie deweloperskim |

### Narzędzia i dokumentacja
- **Postman (Collection v2.1.0)** — pełna interaktywna dokumentacja API z zapisanymi przykładami odpowiedzi i testami.
- **GitHub Actions** — automatyczny pipeline CI (build frontendu + testy integracyjne backendu z kontenerem PostgreSQL 16).

---

## Autorzy i podział obowiązków

### Karol Jabłoński — Frontend (React i wygląd)
Odpowiada za całą wizualną część sklepu i doświadczenie użytkownika:
- Konfiguracja React + Vite.
- Wygląd strony i style CSS.
- Navbar (`Header`) i footer.
- Strona główna (`Home`) wraz z sekcją wyróżnionego albumu (`FeaturedAlbum`).
- Karty produktów (`AlbumCard`, `Cover`).
- Strona szczegółów winyla (`Product`, komponenty `Quantity`, `Reviews`, `ReviewForm`).
- Wygląd koszyka (`Cart`).
- Wygląd formularzy logowania i rejestracji (`AccountForm` z użyciem MUI).
- Wygląd profilu użytkownika, historii i szczegółów zamówień (`Profile`, `OrderDetails`).
- Responsywność strony (RWD).

**Przypisane foldery:**
```text
frontend/src/
├── components/
├── pages/
└── assets/
```

---

### Wiktor Jabrzyk — Logika frontendu (JavaScript i React)
Odpowiada za działanie aplikacji po stronie klienta i integrację z API:
- Routing między podstronami oraz ochrona tras (`ProtectedRoutes` w `App.jsx`).
- Komunikacja z backendem (`client.js` z automatycznym odświeżaniem tokenów JWT i moduły `*Api.js`).
- Wyszukiwanie (z `useDebounce`), filtrowanie i sortowanie produktów (`useProducts`, `useProductDetails`).
- Obsługa koszyka i przeliczanie cen (`CartContext`, `useCart`, `formatters.js`).
- Obsługa logowania, rejestracji i zapamiętywanie sesji (`AuthContext`, `useAuth`, `storage.js`).
- Walidacja formularzy logowania, rejestracji, opinii i ilości (`validators.js`).
- Obsługa opinii (`useReviews`).
- Obsługa zamówień i ich historii (`useOrders`).

**Przypisane foldery:**
```text
frontend/src/
├── api/
├── context/
├── hooks/
└── utils/
```

---

### Jakub Kałużny — Backend i baza danych
Odpowiada za całą część serwerową, model danych i dokumentację API:
- Konfiguracja Node.js i Express.
- Konfiguracja PostgreSQL i połączenia z bazą (`db.js`, `env.js`).
- Tworzenie schematu tabel, relacji i indeksów (`001_init.sql`, `migrate.js`).
- Przygotowanie skryptu seedującego 20 płyt winylowych, konta, opinie i zamówienia (`seed.js`).
- API produktów (`/api/products`).
- API użytkowników (`/api/users`).
- Autoryzacja JWT i rotacja refresh tokenów (`/api/auth`, `authMiddleware.js`, `jwt.js`).
- API koszyka i transakcyjnych zamówień (`/api/cart`, `/api/orders`).
- API opinii (`/api/products/:id/reviews`, `/api/reviews`).
- Uprawnienia administratora (RBAC) oraz testy integracyjne (`api.test.js`).
- Dokumentacja API w Postmanie (`docs/postman/`).

**Przypisane foldery:**
```text
backend/
├── db/
├── src/
└── tests/
```

---

## Struktura projektu

```text
winyl-shop/
├── .github/workflows/ci.yml        # GitHub Actions CI (Frontend build + Backend tests na PostgreSQL)
├── backend/
│   ├── db/
│   │   ├── migrations/001_init.sql # Schemat relacyjnej bazy PostgreSQL (7 tabel + indeksy)
│   │   ├── seeds/seed.js           # Dane startowe (6 kont, 20 płyt, opinie, zamówienia)
│   │   └── migrate.js              # Skrypt uruchamiający migracje
│   ├── src/
│   │   ├── config/                 # Konfiguracja env oraz puli połączeń PostgreSQL
│   │   ├── controllers/            # Kontrolery HTTP (auth, products, users, reviews, cart, orders)
│   │   ├── middlewares/            # Autoryzacja JWT, kontrola ról RBAC, obsługa błędów
│   │   ├── models/                 # Zapytania SQL i transakcje PostgreSQL
│   │   ├── routes/                 # Definicje routerów Express
│   │   ├── services/               # Logika biznesowa i walidacja
│   │   ├── utils/                  # Klasa AppError, funkcje JWT i SHA-256
│   │   ├── app.js                  # Konfiguracja aplikacji Express
│   │   └── server.js               # Punkt startowy serwera HTTP
│   └── tests/api.test.js           # Testy integracyjne API (node:test + supertest)
├── docs/
│   └── postman/
│       ├── README.md               # Instrukcja importu i publikacji dokumentacji Postman
│       ├── winyl-shop.postman_collection.json
│       └── winyl-shop.postman_environment.json
├── frontend/
│   ├── public/                     # Statyczne zasoby (m.in. okładki płyt)
│   └── src/
│       ├── api/                    # Klient HTTP z refresh tokenem i moduły API
│       ├── assets/                 # Zasoby graficzne
│       ├── components/             # Komponenty UI (Header, AlbumCard, Reviews, Quantity, itp.)
│       ├── context/                # AuthContext, CartContext
│       ├── hooks/                  # Custom hooks (useAuth, useCart, useProducts, useOrders, ...)
│       ├── pages/                  # Podstrony (Home, Product, Cart, AccountForm, Profile, OrderDetails)
│       ├── utils/                  # Walidatory, formattery, obsługa localStorage
│       ├── App.jsx                 # Routing i ochrona tras
│       └── style.css               # Style aplikacji
└── README.md
```

---

## Uruchomienie projektu (Setup)

### Wymagania wstępne
- **Node.js** w wersji `20+` (zalecana `22`, zgodna z CI) oraz `npm`
- **PostgreSQL** w wersji `15+` (np. `16`)

### 1. Sklonowanie repozytorium
```bash
git clone <adres-repozytorium>
cd winyl-shop
```

### 2. Utworzenie bazy danych PostgreSQL
Utwórz pustą bazę danych o nazwie `winyl_shop` (np. w `psql` lub pgAdmin):
```sql
CREATE DATABASE winyl_shop;
```

### 3. Konfiguracja i uruchomienie backendu
```bash
cd backend
npm install
```

Utwórz plik `backend/.env` na podstawie [backend/.env.example](backend/.env.example):
```env
PORT=5000
NODE_ENV=development

DATABASE_URL=postgres://postgres:postgres@localhost:5432/winyl_shop

JWT_SECRET=zmien-mnie-access-secret
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=zmien-mnie-refresh-secret
JWT_REFRESH_EXPIRES_IN=7d

CLIENT_URL=http://localhost:5173
```

Wykonaj migracje, zasil bazę danymi testowymi i uruchom serwer:
```bash
npm run db:migrate
npm run db:seed
npm run dev
```

Backend będzie dostępny pod adresem `http://localhost:5000` (healthcheck: `GET http://localhost:5000/api/health`).

### 4. Konfiguracja i uruchomienie frontendu
W drugim terminalu:
```bash
cd frontend
npm install
```

Opcjonalnie utwórz plik `frontend/.env` na podstawie [frontend/.env.example](frontend/.env.example) (domyślnie używane jest `http://localhost:5000/api`):
```env
VITE_API_URL=http://localhost:5000/api
```

Uruchom aplikację deweloperską:
```bash
npm run dev
```

Aplikacja będzie dostępna w przeglądarce pod adresem `http://localhost:5173`.

---

## Konta testowe

Po uruchomieniu `npm run db:seed` w bazie tworzone są konta dla każdego członka zespołu, dedykowane konto dla prowadzącego oraz przykładowe konta klientów:

| Rola | Nazwa użytkownika | Adres e-mail | Hasło | Przeznaczenie |
| :--- | :--- | :--- | :--- | :--- |
| `admin` | `prowadzacy` | `prowadzacy@winylshop.pl` | `Prowadzacy123!` | Konto dla prowadzącego |
| `admin` | `kuba` | `kuba@winylshop.pl` | `Admin123!` | Konto członka zespołu (Admin) |
| `admin` | `karol` | `karol@winylshop.pl` | `Admin123!` | Konto członka zespołu (Admin) |
| `admin` | `wiktor` | `wiktor@winylshop.pl` | `Admin123!` | Konto członka zespołu (Admin) |
| `user` | `marta` | `marta@example.com` | `User123!` | Przykładowy klient (z zamówieniami i opiniami) |
| `user` | `michal` | `michal@example.com` | `User123!` | Przykładowy klient (z opiniami) |

> **Wskazówka do testowania stanu magazynowego:** Płyta `#20` (*Aphex Twin — Selected Ambient Works 85-92*) ma celowo ustawiony `stock = 0`, aby można było łatwo zweryfikować blokadę dodawania niedostępnych produktów.

---

## Architektura bazy danych

Schemat zdefiniowany w [backend/db/migrations/001_init.sql](backend/db/migrations/001_init.sql) składa się z 7 powiązanych tabel:

- `users` — konta użytkowników (`id`, `username`, `email`, `password_hash`, `role` ∈ `{'user', 'admin'}`, `created_at`).
- `refresh_tokens` — aktywne tokeny odświeżania przechowywane w formie hasha SHA-256 (`user_id` FK `ON DELETE CASCADE`, `token_hash`, `expires_at`).
- `products` — katalog płyt winylowych (`title`, `artist`, `genre`, `year`, `description`, `features` JSONB, `price`, `stock`, `cover`, `featured`).
- `cart_items` — pozycje w koszyku z ograniczeniem `UNIQUE (user_id, product_id)`.
- `orders` — nagłówki zamówień (`user_id`, `total_price`, `status`, `created_at`).
- `order_items` — pozycje zamówień ze snapshotem ceny jednostkowej (`unit_price`, `product_id` `ON DELETE SET NULL`).
- `reviews` — recenzje płyt (`rating` 1–5, `email`, `text`) z ograniczeniem `UNIQUE (user_id, product_id)`.

---

## Dokumentacja API (Postman)

Pełna, profesjonalna dokumentacja wszystkich 28 endpointów REST API (wraz z opisami, zmiennymi, 82 zapisanymi przykładami odpowiedzi oraz testami automatycznymi) znajduje się w katalogu [docs/postman/](docs/postman/):

- Przewodnik importu, publikacji dokumentacji i tabela endpointów: [docs/postman/README.md](docs/postman/README.md)
- Kolekcja Postman: [docs/postman/winyl-shop.postman_collection.json](docs/postman/winyl-shop.postman_collection.json)
- Środowisko lokalne: [docs/postman/winyl-shop.postman_environment.json](docs/postman/winyl-shop.postman_environment.json)

---

## Testy automatyczne i CI

### Testy integracyjne backendu
Testy w [backend/tests/api.test.js](backend/tests/api.test.js) weryfikują cały przepływ aplikacji na prawdziwej bazie PostgreSQL (healthcheck, katalog, rejestrację, rotację refresh tokenów, wylogowanie, RBAC `401`/`403`, opinie i blokadę duplikatów `409`, koszyk oraz transakcyjne składanie zamówień) i automatycznie sprzątają po sobie dane testowe:

```bash
cd backend
npm test
```

### Budowanie wersji produkcyjnej frontendu
```bash
cd frontend
npm run build
```

### GitHub Actions CI
Workflow [.github/workflows/ci.yml](.github/workflows/ci.yml) automatycznie uruchamia przy każdym `push` i `pull_request` na gałęziach `main` i `develop`:
1. Instalację zależności i build produkcyjny frontendu (`npm run build`).
2. Kontener `postgres:16-alpine` oraz pełny zestaw testów integracyjnych backendu (`npm test`).
