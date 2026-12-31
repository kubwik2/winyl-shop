import { createContext, useEffect, useState } from "react";
import * as cartApi from "../api/cartApi";
import { useAuth } from "../hooks/useAuth";
import { calculateCartTotals } from "../utils/formatters";

export const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();

  const [items, setItems] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPrice, setTotalPrice] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  function applyCart(data) {
    const nextItems = data?.items || [];
    const totals = calculateCartTotals(nextItems);
    setItems(nextItems);
    setTotalItems(data?.totalItems ?? totals.totalItems);
    setTotalPrice(data?.totalPrice ?? totals.totalPrice);
  }

  useEffect(() => {
    if (!isAuthenticated) {
      applyCart(null);
      setError(null);
      return;
    }
    refreshCart();
  }, [isAuthenticated]);

  async function refreshCart() {
    setIsLoading(true);
    setError(null);
    try {
      const data = await cartApi.getCart();
      applyCart(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }

  async function addItem(productId, quantity = 1) {
    setError(null);
    try {
      const data = await cartApi.addCartItem(productId, quantity);
      applyCart(data);
      return data;
    } catch (err) {
      setError(err.message || "Nie udało się dodać produktu do koszyka");
      throw err;
    }
  }

  async function updateQuantity(productId, quantity) {
    setError(null);
    try {
      const data = await cartApi.updateCartItem(productId, quantity);
      applyCart(data);
      return data;
    } catch (err) {
      setError(err.message || "Nie udało się zaktualizować koszyka");
      throw err;
    }
  }

  async function removeItem(productId) {
    setError(null);
    try {
      const data = await cartApi.removeCartItem(productId);
      applyCart(data);
      return data;
    } catch (err) {
      setError(err.message || "Nie udało się usunąć produktu z koszyka");
      throw err;
    }
  }

  async function clearCart() {
    setError(null);
    try {
      const data = await cartApi.clearCart();
      applyCart(data);
      return data;
    } catch (err) {
      setError(err.message || "Nie udało się opróżnić koszyka");
      throw err;
    }
  }

  function getItemQuantity(productId) {
    const found = items.find((item) => item.productId === productId);
    return found ? found.quantity : 0;
  }

  const value = {
    items,
    totalItems,
    totalPrice,
    isLoading,
    error,
    refreshCart,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    getItemQuantity,
  };
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
