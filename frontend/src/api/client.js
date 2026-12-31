import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  setTokens,
} from "../utils/storage";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

let refreshPromise = null;
let onSessionExpired = null;

export function setOnSessionExpired(callback) {
  onSessionExpired = typeof callback === "function" ? callback : null;
}

export class ApiError extends Error {
  constructor(message, status, data = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

async function parseResponseBody(response) {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

async function refreshAccessToken() {
  if (refreshPromise) {
    return refreshPromise;
  }

  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    return null;
  }

  refreshPromise = (async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });

      if (!response.ok) {
        clearTokens();
        onSessionExpired?.();
        return null;
      }

      const data = await parseResponseBody(response);
      if (!data?.accessToken) {
        clearTokens();
        onSessionExpired?.();
        return null;
      }

      setTokens({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
      });

      return data.accessToken;
    } catch {
      clearTokens();
      onSessionExpired?.();
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export async function apiRequest(path, options = {}) {
  const { method = "GET", body, auth = true, signal, _isRetry = false } = options;
  const headers = {};

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (auth) {
    const token = getAccessToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
  });

  if (response.status === 401 && auth && !_isRetry && getRefreshToken()) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      return apiRequest(path, { ...options, _isRetry: true });
    }
  }

  const data = await parseResponseBody(response);

  if (!response.ok) {
    const message =
      data?.error || data?.message || `Błąd serwera (${response.status})`;
    throw new ApiError(message, response.status, data);
  }

  return data;
}
