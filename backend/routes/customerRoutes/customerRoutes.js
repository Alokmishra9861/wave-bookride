import express from "express";
import {
  searchRides,
  getRideById,
  estimateFare,
  createBooking,
  getMyBookings,
} from "../../controllers/customer/customerController.js";

import { authenticateToken } from "../../middleware/auth.middleware.js";

const router = express.Router();

/* =========================
   CUSTOMER RIDE ROUTES 
========================= */

// Search rides
router.post("/search", authenticateToken, searchRides);

// Estimate fare
router.get("/estimate/fare", authenticateToken, estimateFare);

// Create booking
router.post("/book", authenticateToken, createBooking);

// Get my bookings
router.get("/my-bookings", authenticateToken, getMyBookings);

// IMPORTANT: Dynamic route must be LAST
router.get("/:id", authenticateToken, getRideById);

export default router;
