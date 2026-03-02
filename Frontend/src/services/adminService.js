// src/services/adminService.js
// Admin auth helpers — all authed admin API calls should use adminApi.js instead.
import api from "./api";

// POST /api/admin/login
export const adminLogin = async (email, password) => {
  const response = await api.post("/admin/login", { email, password });
  return response.data;
};
