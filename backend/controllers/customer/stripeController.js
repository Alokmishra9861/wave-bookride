// controllers/customer/stripeController.js
import Stripe from "stripe";
import Booking from "../../models/Booking.js";
import User from "../../models/User.js";

// Lazy-init Stripe so it's created after dotenv has populated process.env
let _stripe = null;
const getStripe = () => {
  if (!_stripe) {
    if (!process.env.STRIPE_SECRET_KEY) {
      throw new Error("STRIPE_SECRET_KEY is not set in environment variables");
    }
    _stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  }
  return _stripe;
};

// ─── POST /api/payments/create-intent ────────────────────────────────────────
// Creates a Stripe PaymentIntent and returns the clientSecret.
// Called just before showing the Stripe card form to the user.
//
// Body: { amount, currency?, rideType, pickupAddress, dropoffAddress }
export const createPaymentIntent = async (req, res) => {
  try {
    const {
      amount,
      currency = "usd",
      rideType,
      pickupAddress,
      dropoffAddress,
    } = req.body;

    if (!amount || amount <= 0) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid amount" });
    }

    // Stripe expects amount in smallest currency unit (cents for USD)
    const amountInCents = Math.round(Number(amount) * 100);

    const paymentIntent = await getStripe().paymentIntents.create({
      amount: amountInCents,
      currency,
      // Restrict to card only — no redirects needed, eliminates Bank/Crypto/CashApp
      payment_method_types: ["card"],
      metadata: {
        userId: req.user?._id?.toString() || req.userId?.toString() || "",
        rideType: rideType || "",
        pickup: pickupAddress || "",
        drop: dropoffAddress || "",
      },
    });

    res.json({
      success: true,
      data: {
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
        amount: amountInCents,
      },
    });
  } catch (err) {
    console.error("createPaymentIntent error:", err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── POST /api/payments/confirm ───────────────────────────────────────────────
// Verifies the PaymentIntent succeeded, then creates the Booking in MongoDB.
// Called by the frontend after stripe.confirmPayment succeeds.
//
// Body: { paymentIntentId, pickupLocation, dropoffLocation, rideType,
//         passengers, totalFare, notes?, scheduledTime? }
export const confirmBooking = async (req, res) => {
  try {
    const {
      paymentIntentId,
      pickupLocation,
      dropoffLocation,
      rideType,
      passengers,
      totalFare,
      notes,
      scheduledTime,
      fareBreakdown,
    } = req.body;

    if (!paymentIntentId) {
      return res
        .status(400)
        .json({ success: false, message: "paymentIntentId is required" });
    }

    // Verify payment actually succeeded with Stripe
    const intent = await getStripe().paymentIntents.retrieve(paymentIntentId);

    if (intent.status !== "succeeded") {
      return res.status(402).json({
        success: false,
        message: `Payment not completed. Status: ${intent.status}`,
      });
    }

    const userId = req.user?._id || req.userId;

    // Idempotency — if this PI was already processed, return the existing booking
    const existing = await Booking.findOne({ transactionId: paymentIntentId });
    if (existing) {
      await existing.populate("customer", "name email").catch(() => {});
      return res.status(200).json({
        success: true,
        message: "Booking already exists for this payment",
        data: { booking: existing },
      });
    }

    // Create the booking
    const booking = new Booking({
      customer: userId,
      pickupLocation,
      dropoffLocation,
      rideType,
      passengers: passengers || 1,
      totalFare,
      paymentMethod: "card",
      paymentStatus: "completed",
      transactionId: paymentIntentId,
      status: "requested",
      scheduledTime: scheduledTime || null,
      notes: notes || "",
      ...(fareBreakdown && { fareBreakdown }),
    });

    await booking.save();

    // Populate customer info (non-critical — don't fail if this errors)
    try {
      await booking.populate("customer", "name email");
    } catch (_) {}

    // Update customer stats (non-critical)
    try {
      await User.findByIdAndUpdate(userId, {
        $inc: { totalRides: 1, totalSpent: totalFare },
      });
    } catch (_) {}

    res.status(201).json({
      success: true,
      message: "Payment confirmed & booking created",
      data: { booking },
    });
  } catch (err) {
    console.error("confirmBooking error:", err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── GET /api/payments/config ─────────────────────────────────────────────────
// Returns the Stripe publishable key so the frontend can load it dynamically.
export const getStripeConfig = async (req, res) => {
  res.json({
    success: true,
    data: { publishableKey: process.env.STRIPE_PUBLISHABLE_KEY },
  });
};
// ─── POST /webhook ───────────────────────────────────────────────────────────────────────
// Stripe CLI forwards events here (stripe listen --forward-to localhost:5000/webhook)
// In production move to a dedicated endpoint with signature verification.
export const handleWebhook = (req, res) => {
  const sig = req.headers["stripe-signature"];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event;
  try {
    if (webhookSecret && sig) {
      event = getStripe().webhooks.constructEvent(
        req.rawBody || req.body,
        sig,
        webhookSecret,
      );
    } else {
      // Dev mode without signature verification
      event = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    }
  } catch (err) {
    console.error("Webhook signature error:", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Log the event (expand to handle specific events as needed)
  console.log(`⚡ Stripe webhook: ${event?.type}`);
  res.json({ received: true });
};
