import express from "express";
import {
  registerDriver,
  loginDriver,
  updateDriverProfile,
} from "../../controllers/driver/driverController.js";
import { protect } from "../../middleware/auth.middleware.js";

const router = express.Router();

// Public routes
router.post("/register", registerDriver);
router.post("/login", loginDriver);

// Protected routes (driver must be logged in)
router.put("/profile", protect, updateDriverProfile);

export default router;
