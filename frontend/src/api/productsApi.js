import { apiRequest } from "./client";

export function getProducts({ search, genre, sort } = {}, { signal } = {}) {
  const params = new URLSearchParams();

  if (search && search.trim()) {
    params.set("search", search.trim());
  }
  if (genre && genre.trim()) {
    params.set("genre", genre.trim());
  }
  if (sort && sort.trim()) {
    params.set("sort", sort.trim());
  }

  const query = params.toString();
  const path = query ? `/products?${query}` : "/products";

  return apiRequest(path, { auth: false, signal });
}

export function getGenres({ signal } = {}) {
  return apiRequest("/products/genres", { auth: false, signal });
}

export function getProductById(id, { signal } = {}) {
  return apiRequest(`/products/${id}`, { auth: false, signal });
}

export function createProduct(productData) {
  return apiRequest("/products", {
    method: "POST",
    body: productData,
  });
}

export function updateProduct(id, productData) {
  return apiRequest(`/products/${id}`, {
    method: "PUT",
    body: productData,
  });
}

export function deleteProduct(id) {
  return apiRequest(`/products/${id}`, {
    method: "DELETE",
  });
}
