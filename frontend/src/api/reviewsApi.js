import { apiRequest } from "./client";

export function getProductReviews(productId, { signal } = {}) {
  return apiRequest(`/products/${productId}/reviews`, {
    auth: false,
    signal,
  });
}

export function createReview(productId, { email, rating, text }) {
  return apiRequest(`/products/${productId}/reviews`, {
    method: "POST",
    body: { email, rating, text },
  });
}

export function updateReview(reviewId, { email, rating, text }) {
  return apiRequest(`/reviews/${reviewId}`, {
    method: "PUT",
    body: { email, rating, text },
  });
}

export function deleteReview(reviewId) {
  return apiRequest(`/reviews/${reviewId}`, {
    method: "DELETE",
  });
}
