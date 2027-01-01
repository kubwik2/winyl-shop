import { useEffect, useState } from "react";
import { getProductById } from "../api/productsApi";

export function useProductDetails(productId) {
  const [product, setProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  function refreshProduct() {
    setReloadKey((k) => k + 1);
  }

  useEffect(() => {
    if (!productId) {
      setProduct(null);
      setIsLoading(false);
      setError(null);
      return;
    }

    const controller = new AbortController();

    async function loadProduct() {
      setIsLoading(true);
      setError(null);

      try {
        const data = await getProductById(productId, {
          signal: controller.signal,
        });
        setProduct(data);
      } catch (err) {
        if (err.name === "AbortError") {
          return;
        }
        setProduct(null);
        setError(err.message || "Nie udało się pobrać szczegółów płyty");
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadProduct();
    return () => controller.abort();
  }, [productId, reloadKey]);

  return { product, isLoading, error, refreshProduct };
}
