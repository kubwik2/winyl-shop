import { useRef, useState } from 'react'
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

function Quantity({ album, quantity, setQuantity }) {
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

function ReviewForm({ onAdd }) {
  const [rating, setRating] = useState(0)

  function submitReview(event) {
    event.preventDefault()
    const text = event.currentTarget.elements.text
    text.value = text.value.trim()
    if (text.reportValidity()) onAdd({ author: 'Ty', rating, text: text.value })
  }

  return (
    <form className="review-form" onSubmit={submitReview}>
      <h3>Dodaj opinię</h3>
      <fieldset>
        <legend>Twoja ocena</legend>
        {[1, 2, 3, 4, 5].map(value => (
          <label key={value} className={value <= rating ? 'selected' : ''}>
            <input
              type="radio"
              name="rating"
              value={value}
              aria-label={`${value} z 5`}
              onChange={() => setRating(value)}
              required
            />
            ★
          </label>
        ))}
      </fieldset>
      <label>
        E-mail
        <input type="email" name="email" autoComplete="email" required />
      </label>
      <label>
        Treść opinii
        <textarea name="text" rows="3" required />
      </label>
      <button type="submit">Dodaj opinię</button>
    </form>
  )
}

function Reviews({ reviews = [] }) {
  const [myReview, setMyReview] = useState(null)
  const list = myReview ? [myReview, ...reviews] : reviews

  return (
    <section className="reviews">
      <div aria-live="polite">
        <h3>Opinie o płycie ({list.length})</h3>
        {!list.length && <p>Ta płyta nie ma jeszcze opinii.</p>}
        {list.map(review => (
          <article key={review.author}>
            <strong>{review.author}</strong>
            <span className="stars" role="img" aria-label={`Ocena: ${review.rating} z 5`}>
              {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
            </span>
            <p>{review.text}</p>
          </article>
        ))}
      </div>
      {myReview ? (
        <p>Twoja opinia jest widoczna tylko do odświeżenia strony.</p>
      ) : (
        <ReviewForm onAdd={setMyReview} />
      )}
    </section>
  )
}

function AlbumDetails({ album, quantity, setQuantity, dialogRef }) {
  return (
    <dialog ref={dialogRef} className="album-details" aria-labelledby={`title-${album.id}`}>
      <form method="dialog">
        <button className="close" aria-label="Zamknij szczegóły">×</button>
      </form>
      <div className="album-info">
        <img src={album.cover} alt={`Okładka płyty ${album.title}`} />
        <div>
          <h2 id={`title-${album.id}`}>{album.title}</h2>
          <p>{album.artist} · {album.year}</p>
          <p>{album.description}</p>
          <strong>{priceFormat.format(album.price)}</strong>
          <p>Dostępne sztuki: {album.stock}</p>
          <div className="purchase">
            <Quantity album={album} quantity={quantity} setQuantity={setQuantity} />
            <button type="button" disabled>Dodaj do koszyka</button>
          </div>
        </div>
      </div>
      <Reviews reviews={album.reviews} />
    </dialog>
  )
}

function AlbumCard({ album }) {
  const dialogRef = useRef(null)
  const [quantity, setQuantity] = useState(1)

  return (
    <>
      <article className="album-card" id={`album-${album.id}`}>
        <h3>
          <button type="button" aria-haspopup="dialog" onClick={() => dialogRef.current.showModal()}>
            <img src={album.cover} alt="" />
            {album.title}
          </button>
        </h3>
        <p>{album.artist} · {album.year}</p>
        <p className="album-description">{album.description}</p>
        <div className="album-bottom">
          <strong>{priceFormat.format(album.price)}</strong>
          <Quantity album={album} quantity={quantity} setQuantity={setQuantity} />
        </div>
      </article>
      <AlbumDetails
        album={album}
        quantity={quantity}
        setQuantity={setQuantity}
        dialogRef={dialogRef}
      />
    </>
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
