// src/routes/customerRoutes/index.js
import express from "express";
import {
  customerLogin,
  customerRegister,
} from "../../controllers/customer/authController.js";
import {
  getMe,
  updateMe,
  uploadPhoto,
  deleteMe,
  getDashboard,
} from "../../controllers/customer/customerController.js";
import * as bookingController from "../../controllers/customer/bookingController.js";
import * as rideController from "../../controllers/customer/rideController.js";
import { protect } from "../../middleware/authentication.js";
import { uploadPhoto as uploadMiddleware } from "../../middleware/upload.middleware.js";
import { getPublicPricing } from "../../controllers/admin/routePricingController.js";

const router = express.Router();

// ── Public ─────────────────────────────────────────────────────────
// Pricing rates (no auth — needed before user logs in to preview fares)
router.get("/pricing/rates", getPublicPricing);

// ✅ Email/password login & registration for customers
router.post("/auth/login", customerLogin);
router.post("/auth/register", customerRegister);

// User
router.get("/me", protect, getMe);
router.get("/dashboard", protect, getDashboard);
router.patch("/me", protect, updateMe);
router.post("/me/photo", protect, uploadMiddleware, uploadPhoto);
router.delete("/me", protect, deleteMe);

// Rides & Bookings
router.post("/rides/search", protect, rideController.searchRides);
router.post("/bookings", protect, bookingController.createBooking);
router.get("/bookings", protect, bookingController.getBookings);
router.get("/bookings/:id", protect, bookingController.getBooking);
router.patch("/bookings/:id/cancel", protect, bookingController.cancelBooking);
router.post("/bookings/:id/rate", protect, bookingController.rateBooking);

export default router;
