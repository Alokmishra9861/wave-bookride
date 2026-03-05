// src/context/AuthContext.jsx
//
// Auth state is now backed by an httpOnly cookie (set by the server on login).
// Cookies are hostname-scoped (RFC 6265), NOT port-scoped, so the session
// survives across any dev port (5173, 5174, 5175, …).
//
// On mount we call GET /api/auth/verify — if the cookie is valid the server
// returns the user object and we restore the session without touching
// localStorage for the token.  We still cache the *user profile* in
// localStorage so the UI renders instantly before the verify round-trip.

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import api from "../services/api";

// ── Create context ────────────────────────────────────────────────────────────
export const AuthContext = createContext(null);

// ── Provider ──────────────────────────────────────────────────────────────────
// Single auth state object — all fields update in ONE setState call = ONE render.
const INITIAL = { user: null, isAuthenticated: false, loading: true };

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(INITIAL);

  // ── Rehydrate: verify cookie with server once on mount ────────────────────
  // Single setState at the end — no optimistic intermediate state, no flicker.
  useEffect(() => {
    let cancelled = false; // guard against unmount race

    const restore = async () => {
      try {
        // Confirm session with the server — httpOnly cookie sent automatically
        const res = await api.get("/auth/me");
        if (cancelled) return;

        if (res.data?.success) {
          const serverUser = res.data.data.user;
          localStorage.setItem("user", JSON.stringify(serverUser));
          setAuth({ user: serverUser, isAuthenticated: true, loading: false });
        } else {
          throw new Error("verify failed");
        }
      } catch {
        if (cancelled) return;
        // Cookie missing or expired — clear stale cache
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        localStorage.removeItem("authToken");
        setAuth({ user: null, isAuthenticated: false, loading: false });
      }
    };

    restore();
    return () => {
      cancelled = true;
    };
  }, []);

  // ── login(userData) ───────────────────────────────────────────────────────
  const login = useCallback((userData) => {
    localStorage.setItem("user", JSON.stringify(userData));
    localStorage.removeItem("token");
    localStorage.removeItem("authToken");
    setAuth({ user: userData, isAuthenticated: true, loading: false });
  }, []);

  // ── logout ────────────────────────────────────────────────────────────────
  const logout = useCallback(() => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    localStorage.removeItem("authToken");
    setAuth({ user: null, isAuthenticated: false, loading: false });
    api.post("/auth/logout").catch(() => {});
  }, []);

  // ── updateUser ────────────────────────────────────────────────────────────
  const updateUser = useCallback((updates) => {
    setAuth((prev) => {
      const next = { ...prev, user: { ...prev.user, ...updates } };
      localStorage.setItem("user", JSON.stringify(next.user));
      return next;
    });
  }, []);

  const { user, isAuthenticated, loading } = auth;

  return (
    <AuthContext.Provider
      value={{
        user,
        token: null,
        isAuthenticated,
        isLoggedIn: isAuthenticated,
        loading,
        login,
        logout,
        updateUser,
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
}

// ── useAuth hook ──────────────────────────────────────────────────────────────
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

export default AuthContext;
