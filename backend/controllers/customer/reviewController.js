// src/controllers/payment.controller.js
import Booking from "../../models/Booking.js";
import { sendSuccess, sendError } from "../../utils/response.js";
import {
  createRazorpayOrder,
  verifySignature,
} from "../services/payment.service.js";

// POST /api/payments/:bookingId/create-order
export async function createOrder(req, res) {
  try {
    const booking = await Booking.findOne({
      _id: req.params.bookingId,
      user: req.user._id,
    });
    if (!booking) return sendError(res, 404, "Booking not found");
    if (booking.paymentStatus === "paid")
      return sendError(res, 400, "Already paid");
    if (booking.paymentMethod !== "online")
      return sendError(res, 400, "Cash booking");

    const order = await createRazorpayOrder(
      booking._id.toString(),
      booking.estimatedFare,
    );
    booking.razorpayOrderId = order.orderId;
    await booking.save();

    sendSuccess(res, order, "Order created");
  } catch (err) {
    sendError(res, 500, err.message);
  }
}

// POST /api/payments/:bookingId/confirm
export async function confirmPayment(req, res) {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;
    const booking = await Booking.findOne({
      _id: req.params.bookingId,
      user: req.user._id,
    });
    if (!booking) return sendError(res, 404, "Booking not found");

    const valid = verifySignature(
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    );
    if (!valid) return sendError(res, 400, "Payment signature invalid");

    booking.razorpayPaymentId = razorpayPaymentId;
    booking.paymentStatus = "paid";
    await booking.save();

    sendSuccess(res, {}, "Payment confirmed");
  } catch (err) {
    sendError(res, 500, err.message);
  }
}
