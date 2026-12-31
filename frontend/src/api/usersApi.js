import { apiRequest } from "./client";

export function getMe({ signal } = {}) {
  return apiRequest("/users/me", { signal });
}

export function updateMe({ username }) {
  return apiRequest("/users/me", {
    method: "PATCH",
    body: { username },
  });
}

export function getUsers({ signal } = {}) {
  return apiRequest("/users", { signal });
}

export function updateUserRole(userId, role) {
  return apiRequest(`/users/${userId}/role`, {
    method: "PATCH",
    body: { role },
  });
}
