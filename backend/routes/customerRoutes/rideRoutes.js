import express from "express";
import {
  bookRide,
  getMyBookings,
  getRides,
  getRideById,
  assignDriver,
  cancelRide,
  getAvailableDrivers,
} from "../../controllers/customer/rideController.js";

import { authenticateToken } from "../../middleware/auth.middleware.js";

const router = express.Router();

/* CUSTOMER ROUTES */
router.post("/book", authenticateToken, bookRide);
router.get("/my-rides", authenticateToken, getMyBookings);

/* ADMIN ROUTES */
router.get("/", getRides);
router.get("/:id", authenticateToken, getRideById);
router.patch("/:id/assign", assignDriver);
router.patch("/:id/cancel", cancelRide);
router.get("/available-drivers", getAvailableDrivers);

export default router;
