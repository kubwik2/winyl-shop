import { useEffect, useState } from "react";
import * as ordersApi from "../api/ordersApi";
import { useAuth } from "./useAuth";
import { useCart } from "./useCart";

export function useOrders({ all = false, autoLoad = true } = {}) {
  const { isAuthenticated } = useAuth();
  const { refreshCart } = useCart();

  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(autoLoad);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      setOrders([]);
      setSelectedOrder(null);
      setError(null);
      setIsLoading(false);
      return;
    }
    if (!autoLoad) {
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();

    async function loadOrders() {
      setIsLoading(true);
      setError(null);

      try {
        const data = await ordersApi.getOrders({
          all,
          signal: controller.signal,
        });
        setOrders(data);
      } catch (err) {
        if (err.name === "AbortError") {
          return;
        }
        setOrders([]);
        setError(err.message || "Nie udało się pobrać zamówień");
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }
    loadOrders();
    return () => controller.abort();
  }, [isAuthenticated, all, autoLoad, reloadKey]);

  function refreshOrders() {
    setReloadKey((k) => k + 1);
  }

  async function loadOrderDetails(orderId) {
    setIsLoadingDetails(true);
    setError(null);

    try {
      const data = await ordersApi.getOrderById(orderId);
      setSelectedOrder(data);
      return data;
    } catch (err) {
      setError(err.message || "Nie udało się pobrać szczegółów zamówienia");
      throw err;
    } finally {
      setIsLoadingDetails(false);
    }
  }

  async function placeOrder() {
    setError(null);
    const created = await ordersApi.createOrder();
    setOrders((prev) => [created, ...prev]);
    await refreshCart();
    return created;
  }

  async function changeStatus(orderId, status) {
    const updated = await ordersApi.updateOrderStatus(orderId, status);
    setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
    if (selectedOrder?.id === orderId) setSelectedOrder(updated);
    return updated;
  }

  return {
    orders,
    isLoading,
    error,
    selectedOrder,
    isLoadingDetails,
    refreshOrders,
    loadOrderDetails,
    placeOrder,
    changeStatus,
  };
}
