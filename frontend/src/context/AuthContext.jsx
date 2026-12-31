import { createContext, useEffect, useState } from "react";
import * as authApi from "../api/authApi";
import { getMe, updateMe } from "../api/usersApi";
import { setOnSessionExpired } from "../api/client";
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  setTokens,
} from "../utils/storage";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setOnSessionExpired(() => setUser(null));
    async function restoreSession() {
      if (!getAccessToken() && !getRefreshToken()) {
        setIsLoading(false);
        return;
      }
      try {
        const profile = await getMe();
        setUser(profile);
      } catch {
        clearTokens();
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    }
    restoreSession();
    return () => setOnSessionExpired(null);
  }, []);

  async function login({ identifier, password }) {
    const data = await authApi.login({ identifier, password });
    setTokens({
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
    });
    setUser(data.user);
    return data.user;
  }
  async function register({ username, email, password }) {
    const data = await authApi.register({ username, email, password });
    setTokens({
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
    });
    setUser(data.user);
    return data.user;
  }
  async function logout() {
    const refreshToken = getRefreshToken();
    try {
      if (refreshToken) {
        await authApi.logout(refreshToken);
      }
    } catch {
    } finally {
      clearTokens();
      setUser(null);
    }
  }
  async function updateProfile({ username }) {
    const updated = await updateMe({ username });
    setUser(updated);
    return updated;
  }

  const value = {
    user,
    isLoading,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === "admin",
    login,
    register,
    logout,
    updateProfile,
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
