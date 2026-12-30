import { apiRequest } from "./client";

export function register({ username, email, password }) {
  return apiRequest("/auth/register", {
    method: "POST",
    body: { username, email, password },
    auth: false,
  });
}

export function login({ identifier, password }) {
  return apiRequest("/auth/login", {
    method: "POST",
    body: { identifier, password },
    auth: false,
  });
}

export function refresh(refreshToken) {
  return apiRequest("/auth/refresh", {
    method: "POST",
    body: { refreshToken },
    auth: false,
  });
}

export function logout(refreshToken) {
  return apiRequest("/auth/logout", {
    method: "POST",
    body: { refreshToken },
    auth: false,
  });
}
