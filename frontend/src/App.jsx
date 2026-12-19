import { useState } from 'react'
import { albums } from './albums'

const priceFormat = new Intl.NumberFormat('pl-PL', {
  style: 'currency',
  currency: 'PLN',
})

function FeaturedAlbum({ album }) {
  return (
    <section className="featured">
      <div>
        <p className="featured-label">Polecana płyta</p>
        <h2>{album.title}</h2>
        <p>{album.artist} · {album.year}</p>
        <a href={`#album-${album.id}`}>
          Zobacz w katalogu <span aria-hidden="true">↓</span>
        </a>
      </div>
      <div className="sleeve">
        <img src={album.cover} alt="" />
      </div>
    </section>
  )
}

function Quantity({ album }) {
  const [quantity, setQuantity] = useState(1)

  if (!album.stock) return <span>Brak w magazynie</span>

  function changeQuantity(event) {
    const value = event.target.valueAsNumber
    if (Number.isNaN(value)) {
      setQuantity('')
    } else {
      setQuantity(Math.max(1, Math.min(album.stock, Math.trunc(value))))
    }
  }

  return (
    <div className="quantity" role="group" aria-label={`Liczba sztuk: ${album.title}`}>
      <button
        type="button"
        aria-label="Zmniejsz ilość"
        disabled={quantity <= 1}
        onClick={() => setQuantity(quantity - 1)}
      >
        −
      </button>
      <input
        type="number"
        min="1"
        max={album.stock}
        value={quantity}
        aria-label={`Liczba sztuk płyty ${album.title}`}
        onChange={changeQuantity}
        onBlur={() => setQuantity(quantity || 1)}
      />
      <button
        type="button"
        aria-label="Zwiększ ilość"
        disabled={quantity >= album.stock}
        onClick={() => setQuantity((quantity || 1) + 1)}
      >
        +
      </button>
    </div>
  )
}

function AlbumCard({ album }) {
  return (
    <article className="album-card" id={`album-${album.id}`}>
      <img src={album.cover} alt={`Okładka płyty ${album.title}`} />
      <h3>{album.title}</h3>
      <p>{album.artist} · {album.year}</p>
      <p className="album-description">{album.description}</p>
      <div className="album-bottom">
        <strong>{priceFormat.format(album.price)}</strong>
        <Quantity album={album} />
      </div>
    </article>
  )
}

function Home() {
  const featured = albums.find(album => album.featured)

  return (
    <main>
      {featured && <FeaturedAlbum album={featured} />}
      <section>
        <h2>Płyty winylowe</h2>
        <div className="album-grid">
          {albums.map(album => (
            <AlbumCard key={album.id} album={album} />
          ))}
        </div>
      </section>
    </main>
  )
}

export default function App() {
  return (
    <>
      <header id="top">
        <h1>
          <a href="/">Winyl Shop</a>
        </h1>
        <input
          type="search"
          placeholder="Szukaj płyty lub wykonawcy"
          aria-label="Szukaj płyty lub wykonawcy"
          disabled
        />
        <nav>
          <button disabled>Konto</button>
          <button disabled>Koszyk</button>
        </nav>
      </header>

      <Home />

      <footer>
        <span>© {new Date().getFullYear()} Winyl Shop</span>
        <a href="#top">Wróć na górę ↑</a>
      </footer>
    </>
  )
}
