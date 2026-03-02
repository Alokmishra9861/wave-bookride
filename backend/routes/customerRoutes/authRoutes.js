import express from "express";
import authController from "../../controllers/customer/authController.js";
import { authenticateToken } from "../../middleware/auth.middleware.js";

const router = express.Router();

// Public Routes
router.post("/register", authController.register);
router.post("/login", authController.login);

// Protected Routes — require a valid token (cookie or Authorization header)
router.post("/logout", authenticateToken, authController.logout);
router.get("/me", authenticateToken, authController.getCurrentUser);

export default router;
