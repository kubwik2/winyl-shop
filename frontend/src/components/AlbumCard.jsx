import { useState } from 'react'
import { Link } from 'react-router-dom'
import { formatPrice } from '../utils/formatters'
import Cover from './Cover'
import Quantity from './Quantity'

export default function AlbumCard({ album }) {
  const [quantity, setQuantity] = useState(1)

  return (
    <article className="album-card">
      <h3>
        <Link to={`/products/${album.id}`} state={{ quantity }}>
          <Cover album={album} />
          {album.title}
        </Link>
      </h3>
      <p>{album.artist} · {album.year}</p>
      <p className="album-description">{album.description}</p>
      <div className="album-bottom">
        <strong>{formatPrice(album.price)}</strong>
        <Quantity title={album.title} stock={album.stock} value={quantity} onChange={setQuantity} />
      </div>
    </article>
  )
}
