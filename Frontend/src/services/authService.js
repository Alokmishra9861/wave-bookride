// src/services/authService.js
// Wraps /api/auth/* endpoints — mirrors backend authRoutes.js
import api from "./api";

// POST /api/auth/register
export const register = async (userData) => {
  const response = await api.post("/auth/register", userData);
  return response.data;
};

// POST /api/auth/login
export const loginUser = async (email, password, accountType = "customer") => {
  const response = await api.post("/auth/login", {
    email,
    password,
    accountType,
  });
  return response.data;
};

// POST /api/auth/logout
export const logoutUser = async () => {
  const response = await api.post("/auth/logout");
  return response.data;
};

// GET /api/auth/verify  — verify current JWT is still valid
export const verifyToken = async () => {
  const response = await api.get("/auth/verify");
  return response.data;
};
