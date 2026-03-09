// backend/routes/customerRoutes/firebaseAuthRoutes.js
import express from "express";
import { firebasePhoneAuth } from "../../controllers/customer/firebaseAuthController.js";
import { otpLimiter } from "../../middleware/ratelimiter.middleware.js";

const router = express.Router();

/**
 * POST /api/auth/firebase-phone
 * Accepts a Firebase ID token after successful phone OTP verification on the client.
 * Returns our own JWT + sets httpOnly cookie — identical shape to email/password login.
 */
router.post("/firebase-phone", otpLimiter, firebasePhoneAuth);

export default router;
