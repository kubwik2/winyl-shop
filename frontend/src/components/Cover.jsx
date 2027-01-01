export default function Cover({ album }) {
  return (
    <img
      src={album.cover || '/covers/fallback.svg'}
      alt={`Okładka płyty ${album.title}`}
      onError={event => {
        const image = event.currentTarget
        if (!image.src.endsWith('/covers/fallback.svg')) image.src = '/covers/fallback.svg'
      }}
    />
  )
}
