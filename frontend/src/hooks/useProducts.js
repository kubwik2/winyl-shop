import { useEffect, useState } from "react";
import { getGenres, getProducts } from "../api/productsApi";
import { useDebounce } from "./useDebounce";

export function useProducts() {
  const [products, setProducts] = useState([]);
  const [genres, setGenres] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("");
  const [sort, setSort] = useState("");

  const debouncedSearch = useDebounce(search, 300);

  useEffect(() => {
    const controller = new AbortController();

    async function loadGenres() {
      try {
        const data = await getGenres({ signal: controller.signal });
        setGenres(data);
      } catch (err) {
        if (err.name === "AbortError") return;
      }
    }

    loadGenres();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts() {
      setIsLoading(true);
      setError(null);

      try {
        const data = await getProducts(
          { search: debouncedSearch, genre, sort },
          { signal: controller.signal },
        );
        setProducts(data);
      } catch (err) {
        if (err.name === "AbortError") {
          return;
        }
        setError(err.message || "Nie udało się pobrać płyt");
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadProducts();
    return () => controller.abort();
  }, [debouncedSearch, genre, sort]);

  function resetFilters() {
    setSearch("");
    setGenre("");
    setSort("");
  }

  return {
    products,
    genres,
    isLoading,
    error,
    search,
    setSearch,
    genre,
    setGenre,
    sort,
    setSort,
    resetFilters,
  };
}
