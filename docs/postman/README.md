# Dokumentacja API (Postman) — Winyl Shop

Ten katalog zawiera kompletną, gotową do publikacji dokumentację REST API sklepu **Winyl Shop** dla aplikacji Postman (format **Collection v2.1.0**).

## Zawartość katalogu

| Plik | Opis |
| :--- | :--- |
| `winyl-shop.postman_collection.json` | Kolekcja **Winyl Shop API** (8 folderów, 39 żądań, 82 zapisane przykłady odpowiedzi `200`/`201`/`4xx`/`5xx`, opisy Markdown, zmienne ścieżek/parametrów i skrypty testowe) |
| `winyl-shop.postman_environment.json` | Środowisko **Winyl Shop Local** z domyślnym `baseUrl` (`http://localhost:5000`) i zmiennymi na tokeny oraz ID zasobów |

---

## Szybki start w Postmanie

### 1. Uruchom backend i zasil bazę danych

```bash
cd backend
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

Domyślnie serwer nasłuchuje pod adresem `http://localhost:5000`.

### 2. Zaimportuj pliki do Postmana

1. Otwórz aplikację **Postman** i kliknij **Import**.
2. Przeciągnij oba pliki z tego katalogu:
   - `winyl-shop.postman_collection.json`
   - `winyl-shop.postman_environment.json`
3. W prawym górnym rogu wybierz środowisko **Winyl Shop Local** *(kolekcja zawiera też domyślne zmienne kolekcji, więc zadziała również bez ręcznego wyboru środowiska)*.

### 3. Zaloguj się jednym kliknięciem

Wyślij żądanie:
- `02. Auth -> Logowanie (Admin — kuba)` — pełne uprawnienia administratora, lub
- `02. Auth -> Logowanie (User — marta)` — konto zwykłego klienta.

Skrypty testowe **automatycznie zapisują** `accessToken` i `refreshToken` w zmiennych, a wszystkie chronione endpointy korzystają z nagłówka `Authorization: Bearer {{accessToken}}`.

---

## Podgląd i publikacja dokumentacji HTML w Postmanie

Kolekcja została zaprojektowana specjalnie pod wbudowany generator dokumentacji Postmana (z opisami Markdown na poziomie kolekcji, folderów i żądań, opisami parametrów oraz zapisanymi przykładami odpowiedzi po prawej stronie):

1. W panelu bocznym Postmana najedź na kolekcję **Winyl Shop API** i kliknij `...` → **View documentation**.
2. Aby wygenerować publiczną stronę WWW z dokumentacją (np. do oddania projektu lub wrzucenia w README):
   - kliknij **Publish** w prawym górnym rogu widoku dokumentacji,
   - wybierz środowisko **Winyl Shop Local** (opcjonalnie),
   - kliknij **Publish** — Postman wygeneruje gotowy link publiczny z przykładami `cURL`, `JavaScript (fetch)`, `Python` oraz podglądem odpowiedzi JSON dla każdego kodu statusu.

---

## Przegląd endpointów API

### 01. Health
| Metoda | Ścieżka | Dostęp | Opis |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Publiczny | Sprawdza status Express oraz połączenie z PostgreSQL |

### 02. Auth
| Metoda | Ścieżka | Dostęp | Opis |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Publiczny | Rejestracja nowego konta (`role: "user"`) + wydanie pary JWT |
| `POST` | `/api/auth/login` | Publiczny | Logowanie po `username`, `email` lub `identifier` |
| `POST` | `/api/auth/refresh` | Publiczny | Rotacja `refreshToken` i wydanie nowej pary tokenów |
| `POST` | `/api/auth/logout` | Publiczny | Unieważnienie `refreshToken` w bazie |

### 03. Products
| Metoda | Ścieżka | Dostęp | Opis |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/products` | Publiczny | Lista płyt (obsługa `?search=`, `?genre=`, `?sort=`) |
| `GET` | `/api/products/genres` | Publiczny | Alfabetyczna lista unikalnych gatunków |
| `GET` | `/api/products/:id` | Publiczny | Szczegóły płyty wraz z obiektem `features` |
| `POST` | `/api/products` | Admin | Dodanie nowej płyty do katalogu |
| `PUT` | `/api/products/:id` | Admin | Aktualizacja danych płyty (obsługuje też częściowe body) |
| `DELETE` | `/api/products/:id` | Admin | Usunięcie płyty z katalogu |

### 04. Users
| Metoda | Ścieżka | Dostęp | Opis |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/users/me` | User / Admin | Profil zalogowanego użytkownika |
| `PATCH` | `/api/users/me` | User / Admin | Zmiana własnej nazwy użytkownika (`username`) |
| `GET` | `/api/users` | Admin | Lista wszystkich kont |
| `PATCH` | `/api/users/:id/role` | Admin | Zmiana roli użytkownika (`user` / `admin`) |

### 05. Reviews
| Metoda | Ścieżka | Dostęp | Opis |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/products/:id/reviews` | Publiczny | Lista opinii dla wybranej płyty |
| `POST` | `/api/products/:id/reviews` | User / Admin | Dodanie opinii (maks. 1 opinia na użytkownika i produkt) |
| `PUT` | `/api/reviews/:reviewId` | Autor | Edycja własnej opinii |
| `DELETE` | `/api/reviews/:reviewId` | Autor / Admin | Usunięcie opinii |

### 06. Cart
| Metoda | Ścieżka | Dostęp | Opis |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/cart` | User / Admin | Pobranie aktualnego koszyka (`items`, `totalItems`, `totalPrice`) |
| `POST` | `/api/cart/items` | User / Admin | Dodanie produktu lub zwiększenie ilości z walidacją `stock` |
| `PATCH` | `/api/cart/items/:productId` | User / Admin | Ustawienie konkretnej ilości w koszyku |
| `DELETE` | `/api/cart/items/:productId` | User / Admin | Usunięcie pozycji z koszyka |
| `DELETE` | `/api/cart` | User / Admin | Wyczyszczenie całego koszyka |

### 07. Orders
| Metoda | Ścieżka | Dostęp | Opis |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/orders` | User / Admin | Złożenie zamówienia z koszyka w transakcji SQL (`FOR UPDATE`) |
| `GET` | `/api/orders` | User / Admin | Historia zamówień (`?all=true` dla `admin` zwraca wszystkie zamówienia) |
| `GET` | `/api/orders/:id` | Właściciel / Admin | Szczegóły zamówienia wraz z pozycjami i ceną z dnia zakupu |
| `PATCH` | `/api/orders/:id/status` | Admin | Zmiana statusu (`Złożone`, `Opłacone`, `Wysłane`, `Dostarczone`, `Anulowane`) |

---

## Konta testowe (po `npm run db:seed`)

| Rola | Username | E-mail | Hasło |
| :--- | :--- | :--- | :--- |
| `admin` | `kuba` | `kuba@winylshop.pl` | `Admin123!` |
| `admin` | `karol` | `karol@winylshop.pl` | `Admin123!` |
| `admin` | `wiktor` | `wiktor@winylshop.pl` | `Admin123!` |
| `admin` | `prowadzacy` | `prowadzacy@winylshop.pl` | `Prowadzacy123!` |
| `user` | `marta` | `marta@example.com` | `User123!` |
| `user` | `michal` | `michal@example.com` | `User123!` |

---

## Zmienne środowiskowe

| Zmienna | Domyślna wartość | Zastosowanie |
| :--- | :--- | :--- |
| `baseUrl` | `http://localhost:5000` | Adres bazowy backendu |
| `accessToken` | *(auto)* | Token JWT ustawiany automatycznie po logowaniu/odświeżeniu |
| `refreshToken` | *(auto)* | Token odświeżania ustawiany automatycznie po logowaniu/odświeżeniu |
| `sampleProductId` | `2` | Przykładowe ID produktu (*Currents — Tame Impala*) |
| `outOfStockProductId` | `20` | ID produktu ze stanem `stock = 0` (*Aphex Twin*) |
| `lastProductId` | *(auto)* | ID ostatnio utworzonego produktu (`POST /api/products`) |
| `lastReviewId` | *(auto)* | ID ostatnio dodanej opinii (`POST /api/products/:id/reviews`) |
| `lastOrderId` | *(auto)* | ID ostatnio złożonego zamówienia (`POST /api/orders`) |
| `targetUserId` | `5` | Domyślne ID użytkownika do testów zmiany roli (`marta`) |
