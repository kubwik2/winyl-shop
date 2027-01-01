import { useEffect } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { useOrders } from "../hooks/useOrders";
import { formatDate, formatPrice } from "../utils/formatters";
import Cover from "../components/Cover";
import ErrorMessage from "../components/ErrorMessage";

export default function OrderDetails() {
  const { id } = useParams();
  const { state } = useLocation();
  const {
    selectedOrder: order,
    loadOrderDetails,
    error,
  } = useOrders({ autoLoad: false });

  useEffect(() => {
    loadOrderDetails(id).catch(() => {});
  }, [id]);

  return (
    <section className="order">
      <Link to={state?.admin ? "/admin" : "/profile"}>Wróć do zamówień</Link>
      <ErrorMessage message={error} />
      {!error && !order && <p>Wczytywanie zamówienia…</p>}
      {order && (
        <>
          <h2>Zamówienie nr {order.id}</h2>
          <p>
            {formatDate(order.createdAt)} · {order.status}
          </p>
          <ul>
            {order.items.map((item) => (
              <li key={item.productId}>
                <Cover album={item} />
                <div>
                  <strong>{item.title}</strong>
                  <small>{item.artist}</small>
                  <span>
                    {item.quantity} × {formatPrice(item.unitPrice)}
                  </span>
                </div>
                <strong>{formatPrice(item.subtotal)}</strong>
              </li>
            ))}
          </ul>
          <p className="cart-total">
            Razem <strong>{formatPrice(order.totalPrice)}</strong>
          </p>
        </>
      )}
    </section>
  );
}
