import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useProductDetails } from '../hooks/useProductDetails'
import { useAuth } from '../hooks/useAuth'
import { useCart } from '../hooks/useCart'
import { previewAlbums } from '../albums'
import { formatPrice } from '../utils/formatters'
import { validateQuantity } from '../utils/validators'
import Cover from '../components/Cover'
import Quantity from '../components/Quantity'
import Reviews from '../components/Reviews'
import ErrorMessage from '../components/ErrorMessage'

function Purchase({ album }) {
  const { isAuthenticated } = useAuth()
  const { addItem, getItemQuantity, isLoading } = useCart()
  const { state, pathname } = useLocation()
  const navigate = useNavigate()
  const inCart = getItemQuantity(album.id)
  const available = album.stock - inCart
  const [quantity, setQuantity] = useState(state?.quantity || 1)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const warning = validateQuantity(quantity, available)

  async function add() {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: pathname, quantity } })
      return
    }
    setBusy(true)
    try {
      await addItem(album.id, quantity)
      navigate('/cart')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <p>Dostępne sztuki: {album.stock} · W koszyku: {inCart}</p>
      <div className="purchase">
        <Quantity title={album.title} stock={available} value={quantity}
          onChange={setQuantity} disabled={busy || isLoading} />
        <button className="primary" onClick={add} disabled={busy || isLoading || !!warning}>
          Dodaj do koszyka
        </button>
      </div>
      <ErrorMessage message={available > 0 && warning ? warning : error} />
    </>
  )
}

function Features({ features }) {
  if (!features) return null
  return (
    <>
      <dl className="features">
        <div><dt>Format</dt><dd>{features.format}</dd></div>
        <div><dt>Prędkość</dt><dd>{features.rpm} RPM</dd></div>
        <div><dt>Kolor</dt><dd>{features.color}</dd></div>
        <div><dt>Wytwórnia</dt><dd>{features.label}</dd></div>
      </dl>
      {features.tracks?.length > 0 && (
        <details className="tracks">
          <summary>Lista utworów</summary>
          <ol>{features.tracks.map(track => <li key={track}>{track}</li>)}</ol>
        </details>
      )}
    </>
  )
}

export default function Product() {
  const { id } = useParams()
  const { product, isLoading, error } = useProductDetails(id)
  const preview = /failed to fetch|networkerror|load failed/i.test(error)
  const album = preview ? previewAlbums.find(item => item.id === Number(id)) : product

  if (isLoading) return <p>Wczytywanie płyty…</p>
  if (!album) return <ErrorMessage message={error || 'Nie znaleziono płyty.'} />

  return (
    <>
      <Link to="/">Wróć do katalogu</Link>
      <section className="album-info">
        <Cover album={album} />
        <div>
          <h2>{album.title}</h2>
          <p>{album.artist} · {album.year} · {album.genre}</p>
          <p>{album.description}</p>
          <Features features={album.features} />
          <strong>{formatPrice(album.price)}</strong>
          {preview ? <p>Podgląd bez połączenia z serwerem. Koszyk i opinie są niedostępne.</p>
            : <Purchase key={id} album={album} />}
        </div>
      </section>
      {!preview && <Reviews key={id} productId={id} />}
    </>
  )
}
