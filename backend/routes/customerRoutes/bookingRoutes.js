// routes/customerRoutes/bookingRoutes.js
// Mounted at: /api/bookings

import express from "express";
import { protect } from "../../middleware/auth.middleware.js";
import { bookingController } from "../../controllers/customer/bookingController.js";

const router = express.Router();

// ── All routes require authentication ───────────────────────────────
router.use(protect);

/**
 * CUSTOMER ROUTES
 */

// Create new booking
// POST /api/bookings
router.post("/", bookingController.createBooking);

// Get my bookings
// GET /api/bookings/my
router.get("/my", bookingController.getMyBookings);

// Get booking by ID
// GET /api/bookings/:id
router.get("/:id", bookingController.getBookingById);

// Cancel booking
// POST /api/bookings/:id/cancel
router.post("/:id/cancel", bookingController.cancelBooking);

// Rate ride
// POST /api/bookings/:id/rate
router.post("/:id/rate", bookingController.rateRide);

// Get booking status
// GET /api/bookings/:id/status
router.get("/:id/status", bookingController.getBookingStatus);

/**
 * DRIVER ROUTES
 */

// Accept ride
// POST /api/bookings/:id/accept
router.post("/:id/accept", bookingController.acceptBooking);

// Mark arrival
// POST /api/bookings/:id/arrive
router.post("/:id/arrive", bookingController.markArrival);

// Start ride (OTP verification handled inside controller)
// POST /api/bookings/:id/start
router.post("/:id/start", bookingController.startRide);

// Complete ride
// POST /api/bookings/:id/complete
router.post("/:id/complete", bookingController.completeRide);

export default router;
