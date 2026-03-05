// routes/customerRoutes/paymentRoutes.js
// Mounted at: /api/payments
import express from "express";
import {
  createPaymentIntent,
  confirmBooking,
  getStripeConfig,
} from "../../controllers/customer/stripeController.js";
import { protect } from "../../middleware/auth.middleware.js";

const router = express.Router();

// GET /api/payments/config  — return publishable key (public)
router.get("/config", getStripeConfig);

// POST /api/payments/create-intent  — create Stripe PaymentIntent
router.post("/create-intent", protect, createPaymentIntent);

// POST /api/payments/confirm  — verify PaymentIntent succeeded + create booking
router.post("/confirm", protect, confirmBooking);

export default router;
