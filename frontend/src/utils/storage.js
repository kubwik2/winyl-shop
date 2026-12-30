const ACCESS_TOKEN_KEY = "winyl_access_token";
const REFRESH_TOKEN_KEY = "winyl_refresh_token";

export function getAccessToken() {
  try {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function getRefreshToken() {
  try {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setTokens({ accessToken, refreshToken } = {}) {
  if (accessToken) {
    try {
      localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    } catch {
      return null;
    }
  }
  if (refreshToken) {
    try {
      localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    } catch {
      return null;
    }
  }
}

export function clearTokens() {
  try {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  } catch {
    return null;
  }
}
