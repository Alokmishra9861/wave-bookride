// src/services/api.js
//
// baseURL strategy:
//   • Default: "/api"  — relative URL, handled by Vite proxy in dev and
//     by a reverse-proxy (nginx/etc.) in production.  Zero hardcoded hosts.
//   • Override: set VITE_API_URL=https://api.example.com/api in .env.production
//     for deployments where the API lives on a different domain.

import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "/api";

const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
  withCredentials: true, // send httpOnly cookie on every request
});

// Attach JWT from localStorage if present (fallback for environments
// where the httpOnly cookie isn’t available, e.g. React Native / Postman)
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (err) => Promise.reject(err),
);

// Response interceptor — DO NOT redirect on 401 here.
// Redirecting via window.location causes a full page reload which re-mounts
// AuthContext which calls /auth/verify which gets 401 which redirects again
// → infinite reload loop.
//
// Auth errors are handled by:
//   • AuthContext.restore() catch block  → sets isAuthenticated=false
//   • <RequireAuth> / <LoginRedirect> in AppRoutes  → <Navigate to="/login">
api.interceptors.response.use(
  (res) => res,
  (err) => Promise.reject(err), // just propagate — callers handle errors
);

export default api;
