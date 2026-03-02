// src/services/payment.service.js
import Razorpay from "razorpay";
import crypto from "crypto";
import logger from "../../config/logger.js";

const rzp =
  process.env.RAZORPAY_KEY_ID &&
  !process.env.RAZORPAY_KEY_ID.startsWith("rzp_test_xxx")
    ? new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
      })
    : null;

export async function createRazorpayOrder(bookingId, amount) {
  if (!rzp) {
    logger.warn("[DEV] Razorpay not configured — returning mock order");
    return {
      orderId: `mock_order_${Date.now()}`,
      amount,
      currency: "INR",
      keyId: "mock_key",
    };
  }
  const order = await rzp.orders.create({
    amount: Math.round(amount * 100),
    currency: "INR",
    receipt: bookingId.toString(),
    payment_capture: 1,
  });
  return {
    orderId: order.id,
    amount,
    currency: "INR",
    keyId: process.env.RAZORPAY_KEY_ID,
  };
}

export function verifySignature(orderId, paymentId, signature) {
  if (!process.env.RAZORPAY_KEY_SECRET) return true; // dev bypass
  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
  return expected === signature;
}
