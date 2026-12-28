import bcrypt from 'bcryptjs';
import {pool} from '../../src/config/db.js';

const users = [
    {
        username: 'kuba',
        email: 'kuba@winylshop.pl',
        password: 'Admin123!',
        role: 'admin',
    },
    {
        username: 'karol',
        email: 'karol@winylshop.pl',
        password: 'Admin123!',
        role: 'admin',
    },
    {
        username: 'wiktor',
        email: 'wiktor@winylshop.pl',
        password: 'Admin123!',
        role: 'admin',
    },
    {
        username: 'prowadzacy',
        email: 'prowadzacy@winylshop.pl',
        password: 'Prowadzacy123!',
        role: 'admin',
    },
    {
        username: 'marta',
        email: 'marta@example.com',
        password: 'User123!',
        role: 'user',
    },
    {
        username: 'michal',
        email: 'michal@example.com',
        password: 'User123!',
        role: 'user',
    },
];

const products = [
    {
        title: 'Random Access Memories',
        artist: 'Daft Punk',
        genre: 'Elektronika',
        year: 2013,
        description:
            'Francuski duet łączy elektronikę z funkiem i disco. Na płycie znajdziesz m.in. „Get Lucky” oraz „Giorgio by Moroder”.',
        features: {
            rpm: 33,
            format: '2xLP 180g',
            color: 'Czarny',
            label: 'Columbia Records',
            tracks: ['Give Life Back to Music', 'Giorgio by Moroder', 'Instant Crush', 'Get Lucky'],
        },
        price: 109.0,
        stock: 5,
        cover: '/covers/daft-punk-random-access-memories.jpg',
        featured: false,
    },
    {
        title: 'Currents',
        artist: 'Tame Impala',
        genre: 'Indie / Pop',
        year: 2015,
        description:
            'Psychodeliczny pop z wyrazistym basem i syntezatorami. Album otwiera kultowe „Let It Happen”.',
        features: {
            rpm: 33,
            format: '2xLP',
            color: 'Czarny',
            label: 'Modular Recordings',
            tracks: ['Let It Happen', 'The Moment', 'The Less I Know the Better', 'Eventually'],
        },
        price: 89.0,
        stock: 3,
        cover: '/covers/tame-impala-currents.jpg',
        featured: true,
    },
    {
        title: 'AM',
        artist: 'Arctic Monkeys',
        genre: 'Rock',
        year: 2013,
        description:
            'Piąty album zespołu z Sheffield z utworami „Do I Wanna Know?” i „R U Mine?”.',
        features: {
            rpm: 33,
            format: '1xLP 180g',
            color: 'Czarny',
            label: 'Domino Recording Co.',
            tracks: ['Do I Wanna Know?', 'R U Mine?', 'Arabella', 'Why’d You Only Call Me When You’re High?'],
        },
        price: 99.0,
        stock: 7,
        cover: '/covers/arctic-monkeys-am.jpg',
        featured: false,
    },
    {
        title: 'The Dark Side of the Moon',
        artist: 'Pink Floyd',
        genre: 'Rock',
        year: 1973,
        description:
            'Album koncepcyjny Pink Floyd o upływie czasu, pieniądzach i presji codziennego życia.',
        features: {
            rpm: 33,
            format: '1xLP 180g Gatefold',
            color: 'Czarny',
            label: 'Harvest / Pink Floyd Records',
            tracks: ['Breathe', 'Time', 'The Great Gig in the Sky', 'Money', 'Us and Them'],
        },
        price: 119.0,
        stock: 4,
        cover: '/covers/pink-floyd-the-dark-side-of-the-moon.jpg',
        featured: false,
    },
    {
        title: 'Kind of Blue',
        artist: 'Miles Davis',
        genre: 'Jazz',
        year: 1959,
        description:
            'Kamień milowy jazzu modalnego nagrany z Johnem Coltrane’em i Billem Evansem.',
        features: {
            rpm: 33,
            format: '1xLP 180g',
            color: 'Czarny',
            label: 'Columbia',
            tracks: ['So What', 'Freddie Freeloader', 'Blue in Green', 'All Blues', 'Flamenco Sketches'],
        },
        price: 115.0,
        stock: 6,
        cover: '/covers/miles-davis-kind-of-blue.jpg',
        featured: false,
    },
    {
        title: 'Abbey Road',
        artist: 'The Beatles',
        genre: 'Rock',
        year: 1969,
        description:
            'Jeden z najsłynniejszych albumów w historii muzyki ze słynnym medleyem na stronie B.',
        features: {
            rpm: 33,
            format: '1xLP 180g',
            color: 'Czarny',
            label: 'Apple Records',
            tracks: ['Come Together', 'Something', 'Here Comes the Sun', 'Golden Slumbers'],
        },
        price: 129.0,
        stock: 5,
        cover: '/covers/the-beatles-abbey-road.jpg',
        featured: false,
    },
    {
        title: 'To Pimp a Butterfly',
        artist: 'Kendrick Lamar',
        genre: 'Hip-Hop',
        year: 2015,
        description:
            'Połączenie hip-hopu, jazzu, funku i soulu — jeden z najwyżej ocenianych albumów XXI wieku.',
        features: {
            rpm: 33,
            format: '2xLP',
            color: 'Czarny',
            label: 'Top Dawg Entertainment',
            tracks: ['Wesley’s Theory', 'King Kunta', 'Alright', 'The Blacker the Berry'],
        },
        price: 139.0,
        stock: 4,
        cover: '/covers/kendrick-lamar-tpab.jpg',
        featured: false,
    },
    {
        title: 'Rumours',
        artist: 'Fleetwood Mac',
        genre: 'Rock',
        year: 1977,
        description:
            'Klasyk soft rocka z ponadczasowymi hitami „Dreams”, „Go Your Own Way” i „The Chain”.',
        features: {
            rpm: 33,
            format: '1xLP 180g',
            color: 'Czarny',
            label: 'Warner Bros.',
            tracks: ['Second Hand News', 'Dreams', 'Go Your Own Way', 'The Chain'],
        },
        price: 105.0,
        stock: 8,
        cover: '/covers/fleetwood-mac-rumours.jpg',
        featured: false,
    },
    {
        title: 'Discovery',
        artist: 'Daft Punk',
        genre: 'Elektronika',
        year: 2001,
        description:
            'Energetyczny french house z klasykami „One More Time”, „Aerodynamic” i „Harder, Better, Faster, Stronger”.',
        features: {
            rpm: 33,
            format: '2xLP',
            color: 'Czarny',
            label: 'Virgin Records',
            tracks: ['One More Time', 'Aerodynamic', 'Digital Love', 'Harder, Better, Faster, Stronger'],
        },
        price: 124.0,
        stock: 3,
        cover: '/covers/daft-punk-discovery.jpg',
        featured: false,
    },
    {
        title: 'IGOR',
        artist: 'Tyler, The Creator',
        genre: 'Hip-Hop',
        year: 2019,
        description:
            'Konceptualny album łączący neo-soul, synth-funk i alternatywny hip-hop, nagrodzony Grammy.',
        features: {
            rpm: 33,
            format: '1xLP',
            color: 'Czarny',
            label: 'Columbia Records',
            tracks: ['IGOR’S THEME', 'EARFQUAKE', 'NEW MAGIC WAND', 'GONE, GONE / THANK YOU'],
        },
        price: 112.0,
        stock: 6,
        cover: '/covers/tyler-the-creator-igor.jpg',
        featured: false,
    },
    {
        title: 'Back to Black',
        artist: 'Amy Winehouse',
        genre: 'Soul / R&B',
        year: 2006,
        description:
            'Nowoczesny klasyk soulu i R&B z niezapomnianym głosem Amy Winehouse i produkcją Marka Ronsona.',
        features: {
            rpm: 33,
            format: '1xLP 180g',
            color: 'Czarny',
            label: 'Island Records',
            tracks: ['Rehab', 'You Know I’m No Good', 'Back to Black', 'Tears Dry on Their Own'],
        },
        price: 95.0,
        stock: 5,
        cover: '/covers/amy-winehouse-back-to-black.jpg',
        featured: false,
    },
    {
        title: 'In Rainbows',
        artist: 'Radiohead',
        genre: 'Indie / Pop',
        year: 2007,
        description:
            'Intymny, bogaty brzmieniowo album łączący alternatywny rock z elektroniką.',
        features: {
            rpm: 33,
            format: '1xLP',
            color: 'Czarny',
            label: 'XL Recordings',
            tracks: ['15 Step', 'Nude', 'Weird Fishes/Arpeggi', 'Reckoner'],
        },
        price: 109.0,
        stock: 4,
        cover: '/covers/radiohead-in-rainbows.jpg',
        featured: false,
    },
    {
        title: 'Wish You Were Here',
        artist: 'Pink Floyd',
        genre: 'Rock',
        year: 1975,
        description:
            'Poruszający hołd dla Syda Barretta z wieloczęściową suitą „Shine On You Crazy Diamond”.',
        features: {
            rpm: 33,
            format: '1xLP 180g',
            color: 'Czarny',
            label: 'Pink Floyd Records',
            tracks: ['Shine On You Crazy Diamond (I–V)', 'Welcome to the Machine', 'Have a Cigar', 'Wish You Were Here'],
        },
        price: 125.0,
        stock: 6,
        cover: '/covers/pink-floyd-wish-you-were-here.jpg',
        featured: false,
    },
    {
        title: 'Blonde',
        artist: 'Frank Ocean',
        genre: 'Soul / R&B',
        year: 2016,
        description:
            'Minimalistyczny, hipnotyzujący album R&B o dorastaniu, pamięci i relacjach.',
        features: {
            rpm: 33,
            format: '2xLP Gatefold',
            color: 'Czarny',
            label: 'Boys Don’t Cry',
            tracks: ['Nikes', 'Ivy', 'Pink + White', 'Self Control', 'Nights'],
        },
        price: 159.0,
        stock: 2,
        cover: '/covers/frank-ocean-blonde.jpg',
        featured: false,
    },
    {
        title: 'A Love Supreme',
        artist: 'John Coltrane',
        genre: 'Jazz',
        year: 1965,
        description:
            'Czteroczęściowa suita jazzowa uważana za jedno z najważniejszych nagrań XX wieku.',
        features: {
            rpm: 33,
            format: '1xLP 180g',
            color: 'Czarny',
            label: 'Impulse!',
            tracks: ['Part I: Acknowledgement', 'Part II: Resolution', 'Part III: Pursuance', 'Part IV: Psalm'],
        },
        price: 118.0,
        stock: 5,
        cover: '/covers/john-coltrane-a-love-supreme.jpg',
        featured: false,
    },
    {
        title: 'Illmatic',
        artist: 'Nas',
        genre: 'Hip-Hop',
        year: 1994,
        description:
            'Debiutancki klasyk nowojorskiego boom-bapu z produkcjami DJ Premiera, Large Professora i Q-Tipa.',
        features: {
            rpm: 33,
            format: '1xLP',
            color: 'Czarny',
            label: 'Columbia Records',
            tracks: ['N.Y. State of Mind', 'Life’s a Bitch', 'The World Is Yours', 'Halftime'],
        },
        price: 102.0,
        stock: 7,
        cover: '/covers/nas-illmatic.jpg',
        featured: false,
    },
    {
        title: 'Mezzanine',
        artist: 'Massive Attack',
        genre: 'Elektronika',
        year: 1998,
        description:
            'Mroczny trip-hop z głębokim basem i niepowtarzalną atmosferą, znany m.in. z „Teardrop” i „Angel”.',
        features: {
            rpm: 33,
            format: '2xLP 180g',
            color: 'Czarny',
            label: 'Virgin Records',
            tracks: ['Angel', 'Risingson', 'Teardrop', 'Inertia Creeps'],
        },
        price: 135.0,
        stock: 4,
        cover: '/covers/massive-attack-mezzanine.jpg',
        featured: false,
    },
    {
        title: 'Nie pytaj o Polskę (Obywatel G.C. — Tak! Tak!)',
        artist: 'Obywatel G.C.',
        genre: 'Polska Klasyka',
        year: 1988,
        description:
            'Kultowy album Grzegorza Ciechowskiego łączący nowofalową elektronikę z polskim rockiem.',
        features: {
            rpm: 33,
            format: '1xLP 180g',
            color: 'Czarny',
            label: 'Polskie Nagrania',
            tracks: ['Tak... tak... to ja', 'Nie pytaj o Polskę', 'Podróż do ciepłych krajów', 'Ani ja, ani ty'],
        },
        price: 94.0,
        stock: 5,
        cover: '/covers/obywatel-gc-tak-tak.jpg',
        featured: false,
    },
    {
        title: 'Interstellar (Original Motion Picture Soundtrack)',
        artist: 'Hans Zimmer',
        genre: 'Soundtrack',
        year: 2014,
        description:
            'Monumentalna ścieżka dźwiękowa z potężnymi organami i emocjonalnymi motywami fortepianowymi.',
        features: {
            rpm: 33,
            format: '2xLP 180g',
            color: 'Czarny',
            label: 'Music On Vinyl',
            tracks: ['Cornfield Chase', 'Stay', 'Mountains', 'No Time for Caution', 'S.T.A.Y.'],
        },
        price: 149.0,
        stock: 3,
        cover: '/covers/hans-zimmer-interstellar.jpg',
        featured: false,
    },
    {
        title: 'Selected Ambient Works 85–92 (Edycja Limitowana)',
        artist: 'Aphex Twin',
        genre: 'Elektronika',
        year: 1992,
        description:
            'Przełomowy album ambient techno — obecnie wyprzedany (świetny do testowania stanu magazynowego 0).',
        features: {
            rpm: 33,
            format: '2xLP Limitowana',
            color: 'Przezroczysty',
            label: 'Apollo / R&S',
            tracks: ['Xtal', 'Tha', 'Pulsewidth', 'Ageispolis', 'Heliosphan'],
        },
        price: 145.0,
        stock: 0,
        cover: '/covers/aphex-twin-saw-85-92.jpg',
        featured: false,
    },
];

async function seed() {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // 1. Użytkownicy — aktualizujemy rolę i hash hasła przy ponownym seedowaniu
        const userMap = new Map();
        for (const user of users) {
            const passwordHash = await bcrypt.hash(user.password, 10);
            await client.query(
                `INSERT INTO users (username, email, password_hash, role)
                 VALUES ($1, $2, $3, $4) ON CONFLICT (username)
         DO
                UPDATE SET
                    email = EXCLUDED.email,
                    password_hash = EXCLUDED.password_hash,
                    role = EXCLUDED.role`,
                [user.username, user.email, passwordHash, user.role]
            );

            const {rows} = await client.query(
                'SELECT id, username, email, role FROM users WHERE username = $1',
                [user.username]
            );
            userMap.set(user.username, rows[0]);
        }
        console.log(`Zaseedowano użytkowników: ${userMap.size}`);

        // 2. Produkty (20 płyt winylowych) — bez dublowania przy ponownym uruchomieniu
        const productMap = new Map();
        for (const product of products) {
            const existing = await client.query(
                'SELECT id, title, price FROM products WHERE title = $1 AND artist = $2',
                [product.title, product.artist]
            );

            if (existing.rows.length > 0) {
                productMap.set(product.title, existing.rows[0]);
            } else {
                const {rows} = await client.query(
                    `INSERT INTO products (title, artist, genre, year, description, features, price, stock, cover,
                                           featured)
                     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING id, title, price`,
                    [
                        product.title,
                        product.artist,
                        product.genre,
                        product.year,
                        product.description,
                        JSON.stringify(product.features),
                        product.price,
                        product.stock,
                        product.cover,
                        product.featured,
                    ]
                );
                productMap.set(product.title, rows[0]);
            }
        }
        console.log(`Zaseedowano płyty winylowe: ${productMap.size}`);

        // 3. Przykładowe opinie (różni użytkownicy i różne płyty)
        const sampleReviews = [
            {
                username: 'marta',
                productTitle: 'Random Access Memories',
                rating: 5,
                text: 'Najczęściej wracam do „Giorgio by Moroder”. Świetnie słychać każdy instrument.',
            },
            {
                username: 'michal',
                productTitle: 'Random Access Memories',
                rating: 5,
                text: 'Referencyjna jakość tłoczenia 180g — zero trzasków, genialna dynamika.',
            },
            {
                username: 'marta',
                productTitle: 'Currents',
                rating: 5,
                text: 'Kupiłam dla „Let It Happen”, a teraz najczęściej słucham drugiej strony.',
            },
            {
                username: 'michal',
                productTitle: 'Currents',
                rating: 4,
                text: 'Bardzo dobry bas. Na moim egzemplarzu słychać kilka drobnych trzasków na początku.',
            },
            {
                username: 'karol',
                productTitle: 'AM',
                rating: 5,
                text: 'Świetna płyta na wieczór, „R U Mine?” brzmi rewelacyjnie na winylu.',
            },
            {
                username: 'wiktor',
                productTitle: 'The Dark Side of the Moon',
                rating: 5,
                text: 'Absolutny obowiązek w każdej kolekcji. Wydanie gatefold prezentuje się znakomicie.',
            },
            {
                username: 'kuba',
                productTitle: 'Kind of Blue',
                rating: 5,
                text: 'Idealny jazz do kodowania wieczorem. Ciepłe analogowe brzmienie.',
            },
            {
                username: 'marta',
                productTitle: 'Back to Black',
                rating: 5,
                text: 'Głos Amy Winehouse na winylu robi niesamowite wrażenie.',
            },
            {
                username: 'michal',
                productTitle: 'To Pimp a Butterfly',
                rating: 5,
                text: 'Genialne połączenie jazzu i hip-hopu, świetna okładka i tłoczenie 2xLP.',
            },
            {
                username: 'wiktor',
                productTitle: 'Interstellar (Original Motion Picture Soundtrack)',
                rating: 4,
                text: 'Organy robią ogromne wrażenie, choć przy cichych fragmentach trzeba dobrze wyczyścić igłę.',
            },
        ];

        let reviewsAdded = 0;
        for (const review of sampleReviews) {
            const user = userMap.get(review.username);
            const product = productMap.get(review.productTitle);
            if (!user || !product) continue;

            const res = await client.query(
                `INSERT INTO reviews (user_id, product_id, email, rating, text)
                 VALUES ($1, $2, $3, $4, $5) ON CONFLICT (user_id, product_id) DO NOTHING`,
                [user.id, product.id, user.email, review.rating, review.text]
            );
            reviewsAdded += res.rowCount;
        }
        console.log(`Dodano nowych opinii: ${reviewsAdded}`);

        // 4. Przykładowe zamówienia historyczne (dodawane tylko jeśli użytkownik nie ma jeszcze zamówień)
        const sampleOrders = [
            {
                username: 'karol',
                status: 'Wysłane',
                items: [
                    {title: 'Currents', quantity: 2},
                    {title: 'The Dark Side of the Moon', quantity: 1},
                ],
            },
            {
                username: 'marta',
                status: 'Dostarczone',
                items: [
                    {title: 'Random Access Memories', quantity: 1},
                    {title: 'Back to Black', quantity: 1},
                ],
            },
            {
                username: 'kuba',
                status: 'Dostarczone',
                items: [
                    {title: 'Kind of Blue', quantity: 1},
                    {title: 'To Pimp a Butterfly', quantity: 1},
                ],
            },
        ];

        let ordersAdded = 0;
        for (const sampleOrder of sampleOrders) {
            const user = userMap.get(sampleOrder.username);
            if (!user) continue;

            const {rows: userOrders} = await client.query(
                'SELECT COUNT(*)::int AS count FROM orders WHERE user_id = $1',
                [user.id]
            );
            if (userOrders[0].count > 0) continue;

            const resolvedItems = sampleOrder.items
                .map((item) => ({
                    product: productMap.get(item.title),
                    quantity: item.quantity,
                }))
                .filter((item) => item.product);

            if (resolvedItems.length === 0) continue;

            const totalPrice = resolvedItems.reduce(
                (sum, item) => sum + Number(item.product.price) * item.quantity,
                0
            );

            const {rows: orderRows} = await client.query(
                `INSERT INTO orders (user_id, total_price, status)
                 VALUES ($1, $2, $3) RETURNING id`,
                [user.id, totalPrice, sampleOrder.status]
            );
            const orderId = orderRows[0].id;

            for (const item of resolvedItems) {
                await client.query(
                    `INSERT INTO order_items (order_id, product_id, quantity, unit_price)
                     VALUES ($1, $2, $3, $4)`,
                    [orderId, item.product.id, item.quantity, item.product.price]
                );
            }
            ordersAdded += 1;
        }
        console.log(`Dodano nowych zamówień historycznych: ${ordersAdded}`);

        await client.query('COMMIT');
        console.log('Seedowanie bazy zakończone pomyślnie.');
    } catch (err) {
        await client.query('ROLLBACK');
        console.error('Błąd podczas seedowania bazy:', err);
        process.exitCode = 1;
    } finally {
        client.release();
        await pool.end();
    }
}

seed();
