import express from "express";
import {
  bookRide,
  getMyBookings,
  getRides,
  getRideById,
  assignDriver,
  cancelRide,
  getAvailableDrivers,
  estimateFare,
  getVehicleTypes,
} from "../../controllers/customer/rideController.js";

import { authenticateToken } from "../../middleware/auth.middleware.js";

const router = express.Router();

/* ── Public fare & vehicle endpoints (no auth needed) ─── */
router.get("/vehicle-types", getVehicleTypes); // load admin-set vehicle list
router.post("/estimate-fare", estimateFare); // calculate fare for a route

/* ── Customer authenticated routes ─── */
router.post("/book", authenticateToken, bookRide);
router.get("/my-rides", authenticateToken, getMyBookings);

/* ── Admin routes ─── */
router.get("/", getRides);
router.get("/:id", authenticateToken, getRideById);
router.patch("/:id/assign", assignDriver);
router.patch("/:id/cancel", cancelRide);
router.get("/available-drivers", getAvailableDrivers);

export default router;
