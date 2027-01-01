import { useProducts } from '../hooks/useProducts'
import { previewAlbums } from '../albums'
import AlbumCard from '../components/AlbumCard'
import FeaturedAlbum from '../components/FeaturedAlbum'
import ErrorMessage from '../components/ErrorMessage'

function filterPreview({ search, genre, sort }) {
  const results = previewAlbums.filter(album =>
    (!genre || album.genre === genre) &&
    `${album.title} ${album.artist}`.toLowerCase().includes(search.trim().toLowerCase())
  )
  if (sort === 'price_asc') results.sort((a, b) => a.price - b.price)
  if (sort === 'price_desc') results.sort((a, b) => b.price - a.price)
  if (sort === 'year_desc') results.sort((a, b) => b.year - a.year)
  if (sort === 'newest') results.reverse()
  return results
}

export default function Home() {
  const catalog = useProducts()
  const { search, genre, sort, error, isLoading } = catalog
  const preview = /failed to fetch|networkerror|load failed/i.test(error)
  const products = preview ? filterPreview(catalog) : catalog.products
  const genres = preview ? [...new Set(previewAlbums.map(album => album.genre))] : catalog.genres
  const featured = products.find(album => album.featured)

  return (
    <>
      {featured && !search && !genre && <FeaturedAlbum album={featured} />}
      <section>
        <h2>Płyty winylowe</h2>
        <div className="filters">
          <input type="search" aria-label="Szukaj płyty lub wykonawcy"
            placeholder="Szukaj płyty lub wykonawcy" value={search}
            onChange={event => catalog.setSearch(event.target.value)} />
          <select aria-label="Gatunek" value={genre} onChange={event => catalog.setGenre(event.target.value)}>
            <option value="">Wszystkie gatunki</option>
            {genres.map(name => <option key={name}>{name}</option>)}
          </select>
          <select aria-label="Sortowanie" value={sort} onChange={event => catalog.setSort(event.target.value)}>
            <option value="">Sortowanie domyślne</option>
            <option value="price_asc">Cena rosnąco</option>
            <option value="price_desc">Cena malejąco</option>
            <option value="year_desc">Rok wydania malejąco</option>
            <option value="newest">Ostatnio dodane</option>
          </select>
          <button className="text-button" onClick={catalog.resetFilters}>Wyczyść filtry</button>
        </div>
        {preview ? <p role="status">Brak połączenia z serwerem. Oglądasz katalog przykładowy.</p>
          : <ErrorMessage message={error} />}
        {isLoading && <p role="status">Wczytywanie płyt…</p>}
        {!isLoading && (!error || preview) && !products.length && <p>Nie znaleziono płyt.</p>}
        {(!error || preview) && (
          <div className="album-grid">
            {products.map(album => <AlbumCard key={album.id} album={album} />)}
          </div>
        )}
      </section>
    </>
  )
}
