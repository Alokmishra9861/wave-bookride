// src/pages/PaymentPage.jsx
// Stripe card-payment form shown between "Confirm Booking" and the success page.
// Receives booking details via react-router location.state from BookRide.jsx.

import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  CardElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import api from "../services/api";

// ── Stripe init ──────────────────────────────────────────────────────────────
// We load the publishable key from .env (VITE_STRIPE_PUBLISHABLE_KEY).
// Falls back to fetching from the backend if the env var is absent.
let stripePromise = null;

async function getStripe() {
  if (stripePromise) return stripePromise;
  const key = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
  if (key) {
    stripePromise = loadStripe(key);
  } else {
    // fallback: ask backend for the key
    const { data } = await api.get("/payments/config");
    stripePromise = loadStripe(data.data.publishableKey);
  }
  return stripePromise;
}

// ── Inner form (rendered inside <Elements>) ───────────────────────────────────
function CheckoutForm({ bookingPayload, fare, clientSecret }) {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();

  // Extract PaymentIntent ID from the clientSecret (format: pi_XXX_secret_XXX)
  const paymentIntentId = clientSecret?.split("_secret_")[0];

  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [cardReady, setCardReady] = useState(false);

  const CARD_STYLE = {
    style: {
      base: {
        fontSize: "16px",
        color: "#1f2937",
        fontFamily: "Inter, system-ui, sans-serif",
        "::placeholder": { color: "#9ca3af" },
      },
      invalid: { color: "#ef4444" },
    },
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements || !cardReady) return;

    setProcessing(true);
    setErrorMsg("");

    try {
      // Step 1 — confirm the card payment directly with Stripe
      const cardElement = elements.getElement(CardElement);
      const { error: stripeError, paymentIntent } =
        await stripe.confirmCardPayment(clientSecret, {
          payment_method: { card: cardElement },
        });

      if (stripeError) {
        // If the PI was already confirmed (user retried), try to find the booking
        const alreadyProcessed =
          stripeError.code === "payment_intent_unexpected_state" ||
          stripeError.message?.toLowerCase().includes("already succeeded") ||
          stripeError.message?.toLowerCase().includes("already been confirmed");

        if (alreadyProcessed && bookingPayload) {
          try {
            const { data } = await api.post("/payments/confirm", {
              paymentIntentId:
                stripeError.payment_intent?.id || paymentIntentId,
              ...bookingPayload,
            });
            if (data.success) {
              navigate(`/booking-success?id=${data.data.booking._id}`, {
                state: { booking: data.data.booking, fare },
                replace: true,
              });
              return;
            }
          } catch (_) {}
        }

        setErrorMsg(stripeError.message || "Payment failed. Please try again.");
        setProcessing(false);
        return;
      }

      if (paymentIntent?.status !== "succeeded") {
        setErrorMsg("Payment was not completed. Please retry.");
        setProcessing(false);
        return;
      }

      // Step 2 — tell backend to verify PI + create Booking in MongoDB
      const { data } = await api.post("/payments/confirm", {
        paymentIntentId: paymentIntent.id,
        ...bookingPayload,
      });

      if (!data.success) {
        setErrorMsg(data.message || "Booking creation failed.");
        setProcessing(false);
        return;
      }

      // Step 3 — success!
      navigate(`/booking-success?id=${data.data.booking._id}`, {
        state: { booking: data.data.booking, fare },
        replace: true,
      });
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message || err.message || "Something went wrong.",
      );
      setProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Card input */}
      <div className="border border-gray-200 rounded-xl px-4 py-3.5 focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500 transition">
        <CardElement
          options={CARD_STYLE}
          onChange={(e) => {
            setCardReady(e.complete);
            if (e.error) setErrorMsg(e.error.message);
            else setErrorMsg("");
          }}
        />
      </div>

      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
          {errorMsg}
        </div>
      )}

      <button
        type="submit"
        disabled={!stripe || !cardReady || processing}
        className="w-full py-3.5 rounded-xl bg-blue-600 text-white font-semibold text-base
                   hover:bg-blue-700 active:scale-[0.98] transition disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {processing ? (
          <span className="flex items-center justify-center gap-2">
            <svg
              className="animate-spin h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v8z"
              />
            </svg>
            Processing...
          </span>
        ) : (
          `Pay $${fare?.totalFare ?? ""} Securely`
        )}
      </button>

      <p className="text-center text-xs text-gray-400 flex items-center justify-center gap-1">
        <svg
          className="w-4 h-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
          />
        </svg>
        Secured by Stripe · SSL Encrypted
      </p>
    </form>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function PaymentPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const { clientSecret, paymentIntentId, bookingPayload, fare } =
    location.state || {};

  const [stripe, setStripe] = useState(null);

  useEffect(() => {
    getStripe().then(setStripe);
  }, []);

  // Guard: if user lands here without state, redirect back
  if (!clientSecret || !bookingPayload) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center space-y-4">
          <p className="text-gray-600">No payment session found.</p>
          <button
            onClick={() => navigate("/booking")}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Back to Booking
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-blue-100 mb-4">
            <svg
              className="w-7 h-7 text-blue-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Complete Payment</h1>
          <p className="text-gray-500 text-sm mt-1">
            You're one step away from your ride
          </p>
        </div>

        {/* Booking Summary Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-5">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
            Booking Summary
          </h2>
          <div className="space-y-2.5 text-sm">
            <div className="flex items-start gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500 mt-1.5 shrink-0" />
              <div>
                <p className="text-xs text-gray-400">Pickup</p>
                <p className="text-gray-800 font-medium">
                  {bookingPayload?.pickupLocation?.address || "—"}
                </p>
              </div>
            </div>
            <div className="border-l-2 border-dashed border-gray-200 ml-1 h-4" />
            <div className="flex items-start gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500 mt-1.5 shrink-0" />
              <div>
                <p className="text-xs text-gray-400">Drop-off</p>
                <p className="text-gray-800 font-medium">
                  {bookingPayload?.dropoffLocation?.address || "—"}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-3 gap-3 text-center text-sm">
            <div>
              <p className="text-xs text-gray-400">Ride Type</p>
              <p className="font-semibold text-gray-700 capitalize">
                {fare?.rideType || bookingPayload?.rideType || "—"}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-400">Distance</p>
              <p className="font-semibold text-gray-700">
                {fare?.distance
                  ? `${(fare.distance * 0.621371).toFixed(1)} mi`
                  : "—"}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-400">Duration</p>
              <p className="font-semibold text-gray-700">
                {fare?.duration ? `${fare.duration} min` : "—"}
              </p>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
            <span className="text-gray-500 font-medium">Total</span>
            <span className="text-2xl font-bold text-blue-600">
              ${fare?.totalFare ?? bookingPayload?.totalFare ?? "—"}
            </span>
          </div>
        </div>

        {/* Stripe form */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">
            Card Details
          </h2>
          {stripe ? (
            <Elements stripe={stripe}>
              <CheckoutForm
                bookingPayload={bookingPayload}
                fare={fare}
                clientSecret={clientSecret}
              />
            </Elements>
          ) : (
            <div className="flex items-center justify-center py-10">
              <svg
                className="animate-spin h-8 w-8 text-blue-600"
                viewBox="0 0 24 24"
                fill="none"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v8z"
                />
              </svg>
            </div>
          )}
        </div>

        {/* Back link */}
        <button
          onClick={() => navigate(-1)}
          className="mt-4 w-full py-2.5 text-sm text-gray-500 hover:text-gray-700 transition"
        >
          ← Go back and change booking
        </button>
      </div>
    </div>
  );
}
