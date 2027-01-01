import { Link } from 'react-router-dom'
import { formatPrice } from '../utils/formatters'
import Cover from './Cover'

export default function AlbumCard({ album }) {
  return (
    <article className="album-card">
      <h3>
        <Link to={`/products/${album.id}`}>
          <Cover album={album} />
          {album.title}
        </Link>
      </h3>
      <p>{album.artist} · {album.year}</p>
      <p className="album-description">{album.description}</p>
      <div className="album-bottom">
        <strong>{formatPrice(album.price)}</strong>
        <small>{album.stock > 0 ? `${album.stock} szt.` : 'Wyprzedane'}</small>
      </div>
    </article>
  )
}
