import express from "express";
import {
  getStats,
  getRevenueChart,
  getRideChart,
  getRecentRides,
} from "../../controllers/admin/dashboardController.js";

const router = express.Router();

// GET /api/admin/dashboard/stats
router.get("/stats", getStats);

// GET /api/admin/dashboard/revenue      ?period=7d|30d|6m|1y
router.get("/revenue", getRevenueChart);

// GET /api/admin/dashboard/ride-stats   ?period=7d|30d
router.get("/ride-stats", getRideChart);

// GET /api/admin/dashboard/recent-rides ?limit=10
router.get("/recent-rides", getRecentRides);

export default router;
