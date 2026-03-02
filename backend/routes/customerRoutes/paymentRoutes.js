// routes/customerRoutes/paymentRoutes.js
// Mounted at: /api/payments
import express from "express";
// import {
//   createPaymentIntent,
//   confirmPayment,
// } from "../../controllers/admin/paymentController.js"; // TODO: These functions don't exist in paymentController
import { protect } from "../../middleware/auth.middleware.js";

const router = express.Router();

// POST /api/payments/create-intent  — create Stripe PaymentIntent
// router.post("/create-intent", protect, createPaymentIntent); // TODO: createPaymentIntent function doesn't exist

// POST /api/payments/confirm  — verify PaymentIntent succeeded + update booking
// router.post("/confirm", protect, confirmPayment); // TODO: confirmPayment function doesn't exist

export default router;
