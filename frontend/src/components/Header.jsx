import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useCart } from '../hooks/useCart'

export default function Header() {
  const { user, isAdmin, logout, isLoading } = useAuth()
  const { totalItems } = useCart()
  const navigate = useNavigate()

  async function signOut() {
    await logout()
    navigate('/', { replace: true })
  }

  return (
    <header id="top">
      <h1><Link to="/">Winyl Shop</Link></h1>
      <nav aria-label="Główne">
        <NavLink to="/">Katalog</NavLink>
        {isAdmin && <NavLink to="/admin">Administracja</NavLink>}
        {!isLoading && (user
          ? <NavLink to="/profile">Moje konto</NavLink>
          : <NavLink to="/login">Zaloguj się</NavLink>
        )}
        <NavLink to="/cart">Koszyk{totalItems > 0 && ` (${totalItems})`}</NavLink>
        {user && <button onClick={signOut}>Wyloguj</button>}
      </nav>
    </header>
  )
}
