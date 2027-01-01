import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useOrders } from '../hooks/useOrders'
import { formatDate, formatPrice } from '../utils/formatters'
import ErrorMessage from '../components/ErrorMessage'

export default function Profile({ admin = false }) {
  const { user } = useAuth()
  const { orders, isLoading, error } = useOrders({ all: admin })

  return (
    <section className="profile">
      <h2>{admin ? 'Zamówienia klientów' : 'Moje konto'}</h2>
      {!admin && (
        <>
          <div className="profile-info">
            <strong>{user.username}</strong>
            <span>{user.email}</span>
          </div>
          <h3>Historia zamówień</h3>
        </>
      )}
      <ErrorMessage message={error} />
      {isLoading && <p>Wczytywanie zamówień…</p>}
      {!isLoading && !error && orders.length === 0 && <p>Brak zamówień.</p>}
      {orders.map(order => (
        <Link className="order-link" key={order.id} to={`/orders/${order.id}`} state={{ admin }}>
          <span>
            <strong>Zamówienie nr {order.id}</strong>
            <small>{admin && `${order.username} · `}{formatDate(order.createdAt)} · {order.status}</small>
          </span>
          <strong>{formatPrice(order.totalPrice)}</strong>
        </Link>
      ))}
    </section>
  )
}
