// src/pages/BookingSuccess.jsx
// Shown after successful Stripe payment + booking creation.
// URL: /booking-success?id=<bookingId>
// Also accepts full booking object via location.state (avoids extra API call).

import React, { useEffect, useState } from "react";
import {
  useSearchParams,
  useLocation,
  useNavigate,
  Link,
} from "react-router-dom";
import api from "../services/api";

// ── Helpers ───────────────────────────────────────────────────────────────────
const fmt = (addr) => {
  if (!addr) return "—";
  return addr.address || addr;
};

const statusColor = {
  requested: "bg-yellow-100 text-yellow-700",
  accepted: "bg-blue-100 text-blue-700",
  ongoing: "bg-purple-100 text-purple-700",
  completed: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

// ── Component ─────────────────────────────────────────────────────────────────
export default function BookingSuccess() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();

  const bookingId = searchParams.get("id");

  const [booking, setBooking] = useState(location.state?.booking || null);
  const [loading, setLoading] = useState(!booking);
  const [error, setError] = useState("");

  useEffect(() => {
    if (booking) return; // already have it from state
    if (!bookingId) {
      setError("No booking ID found.");
      setLoading(false);
      return;
    }

    api
      .get(`/bookings/${bookingId}`)
      .then(({ data }) => {
        if (data.success) setBooking(data.data.booking);
        else setError("Booking not found.");
      })
      .catch(() => setError("Failed to load booking details."))
      .finally(() => setLoading(false));
  }, [bookingId]);

  // ── Loading ────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <svg
          className="animate-spin h-10 w-10 text-blue-600"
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
    );
  }

  // ── Error ──────────────────────────────────────────────────────────────────
  if (error || !booking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="text-center space-y-4">
          <div className="text-5xl">😕</div>
          <p className="text-gray-600">{error || "Something went wrong."}</p>
          <button
            onClick={() => navigate("/booking")}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Book a Ride
          </button>
        </div>
      </div>
    );
  }

  // ── Success ────────────────────────────────────────────────────────────────
  const shortId = `#${String(booking._id || bookingId)
    .slice(-8)
    .toUpperCase()}`;
  const fare = location.state?.fare;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Animated checkmark header */}
        <div className="text-center mb-8">
          <div className="relative inline-flex items-center justify-center w-24 h-24 mb-4">
            {/* outer ring */}
            <div className="absolute inset-0 rounded-full bg-green-100 animate-ping opacity-30" />
            <div className="relative flex items-center justify-center w-24 h-24 rounded-full bg-green-500 shadow-lg shadow-green-200">
              <svg
                className="w-12 h-12 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">
            Booking Confirmed!
          </h1>
          <p className="text-gray-500 mt-1.5">
            Payment received · A driver will be assigned shortly
          </p>
        </div>

        {/* Main card */}
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden mb-4">
          {/* Booking ID bar */}
          <div className="bg-green-600 px-6 py-4 flex items-center justify-between">
            <span className="text-green-100 text-sm font-medium">
              Booking ID
            </span>
            <span className="text-white font-mono font-bold tracking-wider text-lg">
              {shortId}
            </span>
          </div>

          <div className="p-6 space-y-5">
            {/* Route */}
            <div className="space-y-3">
              <div className="flex gap-3">
                <div className="flex flex-col items-center">
                  <span className="w-3 h-3 rounded-full bg-green-500 border-2 border-green-600 mt-1" />
                  <span className="w-0.5 h-8 bg-gray-200 my-1" />
                  <span className="w-3 h-3 rounded-full bg-red-500 border-2 border-red-600" />
                </div>
                <div className="flex flex-col justify-between h-[4rem]">
                  <div>
                    <p className="text-[11px] text-gray-400 uppercase font-semibold">
                      Pickup
                    </p>
                    <p className="text-gray-800 font-medium text-sm leading-snug">
                      {fmt(booking.pickupLocation)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-gray-400 uppercase font-semibold">
                      Drop-off
                    </p>
                    <p className="text-gray-800 font-medium text-sm leading-snug">
                      {fmt(booking.dropoffLocation)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-dashed border-gray-200" />

            {/* Stats grid */}
            <div className="grid grid-cols-2 gap-4">
              {[
                {
                  label: "Ride Type",
                  value: booking.rideType || "—",
                  icon: "🚗",
                },
                {
                  label: "Passengers",
                  value: booking.passengers || 1,
                  icon: "👤",
                },
                ...(fare?.distance
                  ? [
                      {
                        label: "Distance",
                        value: `${(fare.distance * 0.621371).toFixed(1)} mi`,
                        icon: "📍",
                      },
                    ]
                  : []),
                ...(fare?.duration
                  ? [
                      {
                        label: "Est. Duration",
                        value: `${fare.duration} min`,
                        icon: "⏱️",
                      },
                    ]
                  : []),
              ].map(({ label, value, icon }) => (
                <div key={label} className="bg-gray-50 rounded-xl p-3">
                  <p className="text-xs text-gray-400 mb-0.5">{label}</p>
                  <p className="font-semibold text-gray-700 capitalize">
                    {icon} {value}
                  </p>
                </div>
              ))}
            </div>

            <div className="border-t border-dashed border-gray-200" />

            {/* Payment summary */}
            <div className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Payment Method</span>
                <span className="font-semibold text-gray-700 capitalize flex items-center gap-1">
                  💳 {booking.paymentMethod || "card"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Payment Status</span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                  ✓ Paid
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Booking Status</span>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${
                    statusColor[booking.status] || "bg-gray-100 text-gray-600"
                  }`}
                >
                  {booking.status}
                </span>
              </div>
              {booking.transactionId && (
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Transaction ID</span>
                  <span className="text-xs font-mono text-gray-500 truncate max-w-[140px]">
                    {booking.transactionId}
                  </span>
                </div>
              )}
            </div>

            <div className="border-t border-gray-200" />

            {/* Total */}
            <div className="flex items-center justify-between">
              <span className="text-lg font-semibold text-gray-700">
                Total Paid
              </span>
              <span className="text-3xl font-bold text-green-600">
                ${booking.totalFare}
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <Link
            to="/user/rides"
            className="flex-1 py-3.5 rounded-xl bg-blue-600 text-white font-semibold text-center
                       hover:bg-blue-700 transition active:scale-[0.98]"
          >
            My Rides
          </Link>
          <Link
            to="/booking"
            className="flex-1 py-3.5 rounded-xl bg-white border border-gray-200 text-gray-700
                       font-semibold text-center hover:bg-gray-50 transition active:scale-[0.98]"
          >
            Book Another
          </Link>
        </div>

        <p className="text-center text-xs text-gray-400 mt-4">
          You'll receive a confirmation on your registered email.
        </p>
      </div>
    </div>
  );
}
