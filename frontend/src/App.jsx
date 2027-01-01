import { useEffect } from 'react'
import { Link, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'
import Header from './components/Header'
import Home from './pages/Home'
import Product from './pages/Product'
import AccountForm from './pages/AccountForm'
import Cart from './pages/Cart'
import Profile from './pages/Profile'
import OrderDetails from './pages/OrderDetails'

function ProtectedRoutes({ admin = false }) {
  const { isAuthenticated, isAdmin, isLoading } = useAuth()
  const { pathname } = useLocation()

  if (isLoading) return <p>Wczytywanie konta…</p>
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: pathname }} replace />
  if (admin && !isAdmin) return <Navigate to="/profile" replace />
  return <Outlet />
}

export default function App() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products/:id" element={<Product />} />
          <Route path="/login" element={<AccountForm key="login" />} />
          <Route path="/register" element={<AccountForm key="register" register />} />
          <Route element={<ProtectedRoutes />}>
            <Route path="/cart" element={<Cart />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/orders/:id" element={<OrderDetails />} />
          </Route>
          <Route element={<ProtectedRoutes admin />}>
            <Route path="/admin" element={<Profile key="admin" admin />} />
          </Route>
          <Route path="*" element={<p>Nie znaleziono strony. <Link to="/">Wróć do katalogu</Link></p>} />
        </Routes>
      </main>
      <footer>
        <span>© {new Date().getFullYear()} Winyl Shop</span>
        <a href="#top">Wróć na górę ↑</a>
      </footer>
    </>
  )
}
