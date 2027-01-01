import { Link } from 'react-router-dom'
import Cover from './Cover'

export default function FeaturedAlbum({ album }) {
  return (
    <section className="featured">
      <div>
        <p className="featured-label">Polecana płyta</p>
        <h2>{album.title}</h2>
        <p>{album.artist} · {album.year}</p>
        <Link to={`/products/${album.id}`}>Zobacz płytę</Link>
      </div>
      <div className="sleeve"><Cover album={album} /></div>
    </section>
  )
}
