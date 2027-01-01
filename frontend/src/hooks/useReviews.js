import { useEffect, useState } from "react";
import * as reviewsApi from "../api/reviewsApi";
import { useAuth } from "./useAuth";

export function useReviews(productId) {
  const { user, isAdmin } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!productId) {
      setReviews([]);
      setIsLoading(false);
      setError(null);
      return;
    }

    const controller = new AbortController();

    async function loadReviews() {
      setIsLoading(true);
      setError(null);
      try {
        const data = await reviewsApi.getProductReviews(productId, {
          signal: controller.signal,
        });
        setReviews(data);
      } catch (err) {
        if (err.name === "AbortError") {
          return;
        }
        setReviews([]);
        setError(err.message || "Nie udało się pobrać opinii");
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }
    loadReviews();
    return () => controller.abort();
  }, [productId]);

  const userReview = user
    ? reviews.find((r) => r.user_id === user.id) || null
    : null;
  const hasUserReviewed = Boolean(userReview);

  function canEditReview(review) {
    return Boolean(user && review?.user_id === user.id);
  }
  function canDeleteReview(review) {
    return Boolean(user && (review?.user_id === user.id || isAdmin));
  }

  async function addReview({ email, rating, text }) {
    const created = await reviewsApi.createReview(productId, {
      email,
      rating,
      text,
    });
    setReviews((prev) => [created, ...prev]);
    return created;
  }

  async function editReview(reviewId, { email, rating, text }) {
    const updated = await reviewsApi.updateReview(reviewId, {
      email,
      rating,
      text,
    });
    setReviews((prev) => prev.map((r) => (r.id === reviewId ? updated : r)));
    return updated;
  }

  async function removeReview(reviewId) {
    await reviewsApi.deleteReview(reviewId);
    setReviews((prev) => prev.filter((r) => r.id !== reviewId));
  }

  return {
    reviews,
    isLoading,
    error,
    userReview,
    hasUserReviewed,
    canEditReview,
    canDeleteReview,
    addReview,
    editReview,
    removeReview,
  };
}
