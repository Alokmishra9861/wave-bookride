// src/services/adminApi.js
// All responses: { success: true, data: ... }
import api from "./api.js";

export const adminApi = {
  // ── Dashboard ──────────────────────────────────────────────────────────────
  getDashboardStats: () => api.get("/admin/dashboard/stats"),
  getRevenueChart: (period = "6m") =>
    api.get("/admin/dashboard/revenue", { params: { period } }),
  getRideChart: (days = 7) =>
    api.get("/admin/dashboard/ride-stats", { params: { days } }),
  getRecentRides: (limit = 8) =>
    api.get("/admin/dashboard/recent-rides", { params: { limit } }),

  // ── Users ──────────────────────────────────────────────────────────────────
  getUsers: (params = {}) => api.get("/admin/users", { params }),
  getUserById: (id) => api.get(`/admin/users/${id}`),
  toggleUserStatus: (id) => api.patch(`/admin/users/${id}/status`),
  getUserRides: (id) => api.get(`/admin/users/${id}/rides`),

  // ── Drivers ────────────────────────────────────────────────────────────────
  getDriverStats: () => api.get("/admin/drivers/stats"),
  getDrivers: (params = {}) => api.get("/admin/drivers", { params }),
  getDriverById: (id) => api.get(`/admin/drivers/${id}`),
  updateDriverVerification: (id, status) =>
    api.patch(`/admin/drivers/${id}/verification`, { status }),

  // ── Rides ──────────────────────────────────────────────────────────────────
  getRides: (params = {}) => api.get("/admin/rides", { params }),
  getRideById: (id) => api.get(`/admin/rides/${id}`),
  assignDriver: (id, driverId) =>
    api.patch(`/admin/rides/${id}/assign`, { driverId }),
  cancelRide: (id) => api.patch(`/admin/rides/${id}/cancel`),

  // ── Payments ───────────────────────────────────────────────────────────────
  getPaymentStats: () => api.get("/admin/payments/stats"),
  getTransactions: (params = {}) =>
    api.get("/admin/payments/transactions", { params }),

  // ── Analytics ──────────────────────────────────────────────────────────────
  getAnalytics: (period = "6m") =>
    api.get("/admin/analytics", { params: { period } }),

  // ── Route Pricing ──────────────────────────────────────────────────────────
  getRoutePricing: (params = {}) => api.get("/admin/route-pricing", { params }),
  createRoute: (body) => api.post("/admin/route-pricing", body),
  updateRoute: (id, body) => api.put(`/admin/route-pricing/${id}`, body),
  deleteRoute: (id) => api.delete(`/admin/route-pricing/${id}`),

  // ── Support ────────────────────────────────────────────────────────────────
  getTickets: (params = {}) => api.get("/admin/support", { params }),
  getTicketById: (id) => api.get(`/admin/support/${id}`),
  updateTicketStatus: (id, status) =>
    api.patch(`/admin/support/${id}/status`, { status }),

  // ── Notifications ──────────────────────────────────────────────────────────
  getNotifications: () => api.get("/admin/notifications"),
  sendNotification: (body) => api.post("/admin/notifications/send", body),
  markNotifRead: (id) => api.patch(`/admin/notifications/${id}/read`),
  deleteNotification: (id) => api.delete(`/admin/notifications/${id}`),
  // ── Settings ───────────────────────────────────────────────────────────────
  getSettings: () => api.get("/admin/settings"),
  updateSettings: (body) => api.patch("/admin/settings", body),
  changePassword: (body) => api.post("/admin/settings/change-password", body),
};
