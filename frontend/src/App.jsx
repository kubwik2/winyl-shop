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

      <footer>
        <span>© {new Date().getFullYear()} Winyl Shop</span>
        <a href="#top">Wróć na górę ↑</a>
      </footer>
    </>
  )
}
