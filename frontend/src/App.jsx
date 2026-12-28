import { useEffect, useRef, useState } from 'react'
import { albums, demoProfile } from './albums'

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
        <a href={`#album-${album.id}`}>Zobacz w katalogu</a>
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

function AlbumDetails({ album, quantity, setQuantity, dialogRef, inCart, onAdd }) {
  const remaining = album.stock - inCart

  function addToCart() {
    dialogRef.current.close()
    onAdd(album, quantity)
    setQuantity(1)
  }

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
          <p>Dostępne sztuki: {album.stock} · W koszyku: {inCart}</p>
          <div className="purchase">
            <Quantity album={album} quantity={quantity} setQuantity={setQuantity} />
            <button type="button" disabled={!quantity || quantity > remaining} onClick={addToCart}>
              Dodaj do koszyka
            </button>
          </div>
          {quantity > remaining && (
            <p role="status">
              {remaining ? `Możesz dodać jeszcze ${remaining} szt.` : 'Wszystkie dostępne sztuki są już w koszyku.'}
            </p>
          )}
        </div>
      </div>
      <Reviews reviews={album.reviews} />
    </dialog>
  )
}

function AlbumCard({ album, inCart, onAdd }) {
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
        inCart={inCart}
        onAdd={onAdd}
        quantity={quantity}
        setQuantity={setQuantity}
        dialogRef={dialogRef}
      />
    </>
  )
}

function Home({ cart, onAdd }) {
  const featured = albums.find(album => album.featured)

  return (
    <main>
      {featured && <FeaturedAlbum album={featured} />}
      <section>
        <h2>Płyty winylowe</h2>
        <div className="album-grid">
          {albums.map(album => (
            <AlbumCard key={album.id} album={album} inCart={cart[album.id] || 0} onAdd={onAdd} />
          ))}
        </div>
      </section>
    </main>
  )
}

function OrderDetails({ order }) {
  const total = order.items.reduce((sum, item) => sum + item.price * item.quantity, 0)

  return (
    <details className="order">
      <summary>
        <span>
          <strong>Zamówienie nr {order.id}</strong>
          <small>{order.date} · {order.status}</small>
        </span>
        <strong>{priceFormat.format(total)}</strong>
      </summary>
      <ul>
        {order.items.map(item => {
          const album = albums.find(album => album.id === item.albumId)
          return (
            <li key={item.albumId}>
              {album && <img src={album.cover} alt="" />}
              <div>
                <strong>{album?.title ?? 'Płyta niedostępna'}</strong>
                <small>{album?.artist}</small>
                <span>{item.quantity} × {priceFormat.format(item.price)}</span>
              </div>
              <strong>{priceFormat.format(item.price * item.quantity)}</strong>
            </li>
          )
        })}
      </ul>
    </details>
  )
}

function Profile({ user, onBack }) {
  return (
    <>
      <h2 id="account-title">Profil przykładowy</h2>
      <div className="profile-info">
        <strong>{user.username}</strong>
        <span>{user.email}</span>
      </div>
      <h3>Historia zamówień</h3>
      {user.orders.length === 0 && <p>Brak zamówień.</p>}
      {user.orders.map(order => <OrderDetails key={order.id} order={order} />)}
      <button className="profile-link" onClick={onBack}>Wróć do logowania</button>
    </>
  )
}

function AccountForm({ onPreview }) {
  const [register, setRegister] = useState(false)
  const [message, setMessage] = useState('')

  function switchForm() {
    setRegister(!register)
    setMessage('')
  }

  function handleSubmit(event) {
    event.preventDefault()
    setMessage('To podgląd formularza. Dane nie zostały wysłane.')
  }

  return (
    <>
      <h2 id="account-title">{register ? 'Rejestracja' : 'Logowanie'}</h2>
      <form key={register} method="dialog" onSubmit={handleSubmit} onInput={() => setMessage('')}>
        <label>
          Nazwa użytkownika
          <input name="username" autoComplete="username" required pattern=".*\S.*" />
        </label>
        {register && (
          <label>
            E-mail
            <input type="email" name="email" autoComplete="email" required />
          </label>
        )}
        <label>
          Hasło
          <input
            type="password"
            name="password"
            autoComplete={register ? 'new-password' : 'current-password'}
            required
          />
        </label>
        <button type="submit">{register ? 'Załóż konto' : 'Zaloguj się'}</button>
        {message && <span role="status">{message}</span>}
      </form>
      <p>
        {register ? 'Masz już konto?' : 'Nie masz konta?'}{' '}
        <button type="button" onClick={switchForm}>
          {register ? 'Zaloguj się' : 'Zarejestruj się'}
        </button>
      </p>
      {!register && (
        <button className="profile-link" onClick={onPreview}>Zobacz przykładowy profil</button>
      )}
    </>
  )
}

function AccountDialog({ onClose }) {
  const dialogRef = useRef(null)
  const [preview, setPreview] = useState(false)

  useEffect(() => {
    dialogRef.current.showModal()
  }, [])

  return (
    <dialog
      className={preview ? 'account-dialog profile' : 'account-dialog'}
      ref={dialogRef}
      aria-labelledby="account-title"
      onClose={onClose}
    >
      <button className="close" aria-label="Zamknij" onClick={() => dialogRef.current.close()}>
        ×
      </button>
      {preview ? (
        <Profile user={demoProfile} onBack={() => setPreview(false)} />
      ) : (
        <AccountForm onPreview={() => setPreview(true)} />
      )}
    </dialog>
  )
}

function CartItem({ album, quantity, onChange, onRemove }) {
  return (
    <li className="cart-item">
      <img src={album.cover} alt="" />
      <div className="cart-album">
        <h3>{album.title}</h3>
        <p>{album.artist}</p>
        <button className="remove" aria-label={`Usuń z koszyka: ${album.title}`} onClick={onRemove}>
          Usuń
        </button>
      </div>
      <Quantity album={album} quantity={quantity} setQuantity={onChange} />
      <strong>{priceFormat.format(album.price * (quantity || 1))}</strong>
    </li>
  )
}

function CartDialog({ dialogRef, cart, setCart }) {
  const items = albums.filter(album => album.id in cart)
  const total = items.reduce((sum, album) => sum + album.price * (cart[album.id] || 1), 0)

  function removeItem(id) {
    const updated = { ...cart }
    delete updated[id]
    setCart(updated)
  }

  return (
    <dialog className="cart-dialog" ref={dialogRef} aria-labelledby="cart-title">
      <button className="close" aria-label="Zamknij koszyk" onClick={() => dialogRef.current.close()}>
        ×
      </button>
      <h2 id="cart-title">Koszyk</h2>
      {items.length === 0 ? (
        <p>Twój koszyk jest pusty.</p>
      ) : (
        <>
          <ul>
            {items.map(album => (
              <CartItem
                key={album.id}
                album={album}
                quantity={cart[album.id]}
                onChange={value => setCart({ ...cart, [album.id]: value })}
                onRemove={() => removeItem(album.id)}
              />
            ))}
          </ul>
          <p className="cart-total" aria-live="polite">
            Razem <strong>{priceFormat.format(total)}</strong>
          </p>
        </>
      )}
      <div className="cart-actions">
        <button className="back" onClick={() => dialogRef.current.close()}>Wróć do katalogu</button>
        {items.length > 0 && <button disabled>Złóż zamówienie</button>}
      </div>
    </dialog>
  )
}

export default function App() {
  const [accountOpen, setAccountOpen] = useState(false)
  const cartRef = useRef(null)
  const [cart, setCart] = useState({})
  const count = Object.values(cart).reduce((sum, quantity) => sum + (quantity || 1), 0)

  function addToCart(album, quantity) {
    setCart({ ...cart, [album.id]: (cart[album.id] || 0) + quantity })
    cartRef.current.showModal()
  }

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
          <button aria-haspopup="dialog" onClick={() => setAccountOpen(true)}>
            Konto
          </button>
          <button aria-haspopup="dialog" onClick={() => cartRef.current.showModal()}>
            Koszyk{count > 0 && ` (${count})`}
          </button>
        </nav>
      </header>

      {accountOpen && <AccountDialog onClose={() => setAccountOpen(false)} />}
      <CartDialog dialogRef={cartRef} cart={cart} setCart={setCart} />
      <Home cart={cart} onAdd={addToCart} />

      <footer>
        <span>© {new Date().getFullYear()} Winyl Shop</span>
        <a href="#top">Wróć na górę ↑</a>
      </footer>
    </>
  )
}
