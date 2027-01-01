import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../hooks/useCart";
import { useOrders } from "../hooks/useOrders";
import { formatPrice } from "../utils/formatters";
import Cover from "../components/Cover";
import Quantity from "../components/Quantity";
import ErrorMessage from "../components/ErrorMessage";

export default function Cart() {
  const { items, totalPrice, isLoading, error, updateQuantity, removeItem } =
    useCart();
  const { placeOrder } = useOrders({ autoLoad: false });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  async function perform(action) {
    setBusy(true);
    setMessage("");
    try {
      await action();
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function checkout() {
    const order = await placeOrder();
    navigate(`/orders/${order.id}`, { replace: true });
  }

  return (
    <section className="cart-page">
      <h2>Koszyk</h2>
      <ErrorMessage message={message || error} />
      {isLoading && <p>Wczytywanie koszyka…</p>}
      {!isLoading && !items.length && !error && <p>Twój koszyk jest pusty.</p>}
      {items.length > 0 && (
        <>
          <ul>
            {items.map((item) => (
              <li className="cart-item" key={item.productId}>
                <Cover album={item} />
                <div className="cart-album">
                  <h3>
                    <Link to={`/products/${item.productId}`}>{item.title}</Link>
                  </h3>
                  <p>{item.artist}</p>
                  <button
                    className="text-button remove"
                    disabled={busy || isLoading}
                    aria-label={`Usuń z koszyka: ${item.title}`}
                    onClick={() => perform(() => removeItem(item.productId))}
                  >
                    Usuń
                  </button>
                </div>
                <Quantity
                  title={item.title}
                  stock={item.stock}
                  value={item.quantity}
                  disabled={busy || isLoading}
                  onChange={(value) =>
                    perform(() => updateQuantity(item.productId, value))
                  }
                />
                <strong>{formatPrice(item.subtotal)}</strong>
              </li>
            ))}
          </ul>
          <p className="cart-total" aria-live="polite">
            Razem <strong>{formatPrice(totalPrice)}</strong>
          </p>
        </>
      )}
      <div className="cart-actions">
        <Link to="/">Wróć do katalogu</Link>
        {items.length > 0 && (
          <button
            className="primary"
            disabled={
              busy ||
              isLoading ||
              items.some((item) => item.quantity > item.stock)
            }
            onClick={() => perform(checkout)}
          >
            Złóż zamówienie
          </button>
        )}
      </div>
    </section>
  );
}
