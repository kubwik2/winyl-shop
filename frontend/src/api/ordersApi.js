import { apiRequest } from "./client";

export function createOrder() {
  return apiRequest("/orders", {
    method: "POST",
  });
}

export function getOrders({ all = false, signal } = {}) {
  const path = all ? "/orders?all=true" : "/orders";
  return apiRequest(path, { signal });
}

export function getOrderById(id, { signal } = {}) {
  return apiRequest(`/orders/${id}`, { signal });
}

export function updateOrderStatus(id, status) {
  return apiRequest(`/orders/${id}/status`, {
    method: "PATCH",
    body: { status },
  });
}
