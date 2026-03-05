// src/pages/BookRide.jsx
// Split-layout booking page:
//   LEFT  → location inputs with autocomplete, vehicle fare cards, booking options
//   RIGHT → Leaflet map that zooms/pans as the user types locations

import React, { useState, useEffect, useRef } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useBooking } from "../context/BookingContext";
import { searchLocations } from "../utils/api";

// ── Fix Leaflet default-icon paths broken by Vite asset bundling ─────────────
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

const greenIcon = new L.Icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

const redIcon = new L.Icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

// ── Map controller: animates the map whenever coords change ─────────────────
function MapController({ pickupCoords, dropoffCoords }) {
  const map = useMap();
  useEffect(() => {
    if (pickupCoords && dropoffCoords) {
      const bounds = L.latLngBounds(
        [pickupCoords.lat, pickupCoords.lng],
        [dropoffCoords.lat, dropoffCoords.lng],
      );
      map.fitBounds(bounds, { padding: [60, 60], animate: true });
    } else if (pickupCoords) {
      map.flyTo([pickupCoords.lat, pickupCoords.lng], 14, { animate: true });
    } else if (dropoffCoords) {
      map.flyTo([dropoffCoords.lat, dropoffCoords.lng], 14, { animate: true });
    }
  }, [map, pickupCoords, dropoffCoords]);
  return null;
}

const PAYMENT_METHODS = [
  { value: "cash", label: "Cash", icon: "💵" },
  { value: "card", label: "Card", icon: "💳" },
  { value: "wallet", label: "Wallet", icon: "👛" },
];

function Spinner({ className = "h-5 w-5" }) {
  return (
    <svg
      className={`animate-spin ${className} text-blue-600`}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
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
  );
}

// ── Main page ────────────────────────────────────────────────────────────────
const BookRide = () => {
  const navigate = useNavigate();
  const { updateBookingData } = useBooking();

  // Location state
  const [pickupText, setPickupText] = useState("");
  const [dropoffText, setDropoffText] = useState("");
  const [pickupCoords, setPickupCoords] = useState(null); // { lat, lng }
  const [dropoffCoords, setDropoffCoords] = useState(null);
  const [pickupSuggestions, setPickupSuggestions] = useState([]);
  const [dropoffSuggestions, setDropoffSuggestions] = useState([]);
  const [showPickupDrop, setShowPickupDrop] = useState(false);
  const [showDropoffDrop, setShowDropoffDrop] = useState(false);

  // Fare / route state
  const [vehicleTypes, setVehicleTypes] = useState([]); // loaded from backend
  const [selectedVehicle, setSelectedVehicle] = useState(null); // chosen before fare check
  const [fareResult, setFareResult] = useState(null); // result after "Check Fare"
  const [routeInfo, setRouteInfo] = useState(null); // { distanceKm, durationMin }
  const [loadingFare, setLoadingFare] = useState(false);

  // Booking options
  const [passengers, setPassengers] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [notes, setNotes] = useState("");

  // Submission state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const pickupTimer = useRef(null);
  const dropoffTimer = useRef(null);

  // Load vehicle types from backend on mount (fallback to defaults if offline)
  useEffect(() => {
    api
      .get("/rides/vehicle-types")
      .then((r) => {
        if (r.data.success) setVehicleTypes(r.data.data);
      })
      .catch(() =>
        setVehicleTypes([
          {
            rideType: "car",
            name: "Economy",
            icon: "🚗",
            description: "Affordable",
            capacity: 4,
            baseFare: 3,
            perKmRate: 1.5,
            eta: "3 min",
          },
          {
            rideType: "sedan",
            name: "Sedan",
            icon: "🚙",
            description: "Comfortable",
            capacity: 4,
            baseFare: 5,
            perKmRate: 2.0,
            eta: "5 min",
          },
          {
            rideType: "bike",
            name: "Bike",
            icon: "🏍️",
            description: "Quick cheap",
            capacity: 1,
            baseFare: 2,
            perKmRate: 0.75,
            eta: "2 min",
          },
          {
            rideType: "premium",
            name: "Premium",
            icon: "🚘",
            description: "Luxury",
            capacity: 4,
            baseFare: 7,
            perKmRate: 3.0,
            eta: "7 min",
          },
        ]),
      );
  }, []);

  // ── Helpers
  const resetFare = () => {
    setFareResult(null);
    setRouteInfo(null);
    setError("");
  };

  // ── Location handlers ─────────────────────────────────────────────────
  const handlePickupChange = (val) => {
    setPickupText(val);
    setPickupCoords(null);
    resetFare();
    clearTimeout(pickupTimer.current);
    if (val.length < 3) {
      setPickupSuggestions([]);
      setShowPickupDrop(false);
      return;
    }
    pickupTimer.current = setTimeout(async () => {
      try {
        const results = await searchLocations(val);
        setPickupSuggestions(results);
        setShowPickupDrop(true);
      } catch {
        /* ignore */
      }
    }, 400);
  };

  const handleDropoffChange = (val) => {
    setDropoffText(val);
    setDropoffCoords(null);
    resetFare();
    clearTimeout(dropoffTimer.current);
    if (val.length < 3) {
      setDropoffSuggestions([]);
      setShowDropoffDrop(false);
      return;
    }
    dropoffTimer.current = setTimeout(async () => {
      try {
        const results = await searchLocations(val);
        setDropoffSuggestions(results);
        setShowDropoffDrop(true);
      } catch {
        /* ignore */
      }
    }, 400);
  };

  const selectPickup = (s) => {
    setPickupText(s.address);
    setPickupCoords(s.coordinates);
    setShowPickupDrop(false);
    setPickupSuggestions([]);
  };

  const selectDropoff = (s) => {
    setDropoffText(s.address);
    setDropoffCoords(s.coordinates);
    setShowDropoffDrop(false);
    setDropoffSuggestions([]);
  };

  const swapLocations = () => {
    const [pt, pc, dt, dc] = [
      pickupText,
      pickupCoords,
      dropoffText,
      dropoffCoords,
    ];
    setPickupText(dt);
    setPickupCoords(dc);
    setDropoffText(pt);
    setDropoffCoords(pc);
    resetFare();
  };

  // Check Fare (manual button trigger — calls backend with selected vehicle)
  const handleCheckFare = async () => {
    if (!pickupCoords || !dropoffCoords || !selectedVehicle) return;
    setLoadingFare(true);
    setFareResult(null);
    setError("");
    try {
      const res = await api.post("/rides/estimate-fare", {
        pickupLat: pickupCoords.lat,
        pickupLng: pickupCoords.lng,
        dropoffLat: dropoffCoords.lat,
        dropoffLng: dropoffCoords.lng,
        rideType: selectedVehicle,
      });
      if (res.data.success) {
        setFareResult(res.data.data.estimates[0]);
        setRouteInfo({
          distanceKm: res.data.data.distanceKm,
          durationMin: res.data.data.durationMin,
        });
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not reach backend. Is the server running?",
      );
    } finally {
      setLoadingFare(false);
    }
  };

  // Book ride — create Stripe PaymentIntent then navigate to payment page
  const handleBooking = async () => {
    if (!fareResult || !pickupCoords || !dropoffCoords) return;

    setLoading(true);
    setError("");
    try {
      const bookingPayload = {
        pickupLocation: {
          address: pickupText,
          latitude: pickupCoords.lat,
          longitude: pickupCoords.lng,
        },
        dropoffLocation: {
          address: dropoffText,
          latitude: dropoffCoords.lat,
          longitude: dropoffCoords.lng,
        },
        rideType: fareResult.rideType,
        passengers,
        totalFare: fareResult.totalFare,
        paymentMethod: "card",
        ...(notes && { notes }),
      };

      // Create Stripe PaymentIntent on the backend
      const { data } = await api.post("/payments/create-intent", {
        amount: fareResult.totalFare,
        currency: "usd",
        rideType: fareResult.rideType,
        pickupAddress: pickupText,
        dropoffAddress: dropoffText,
      });

      if (!data.success) {
        setError(data.message || "Could not initiate payment.");
        return;
      }

      // Store in context and navigate to Stripe form
      updateBookingData({ ...bookingPayload });
      navigate("/payment", {
        state: {
          clientSecret: data.data.clientSecret,
          paymentIntentId: data.data.paymentIntentId,
          bookingPayload,
          fare: fareResult,
        },
      });
    } catch (err) {
      setError(
        err.response?.status === 401
          ? "Please log in to book a ride."
          : err.response?.data?.message || "Booking failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  // ── Derived values ─────────────────────────────────────────────────────
  const routePolyline =
    pickupCoords && dropoffCoords
      ? [
          [pickupCoords.lat, pickupCoords.lng],
          [dropoffCoords.lat, dropoffCoords.lng],
        ]
      : null;
  const mapCenter = pickupCoords
    ? [pickupCoords.lat, pickupCoords.lng]
    : [39.8283, -98.5795]; // USA center
  const bothLocationsReady = !!(pickupCoords && dropoffCoords);
  const canCheckFare = bothLocationsReady && selectedVehicle && !loadingFare;
  const canBook = !!(fareResult && !loading);

  // ── Main layout ────────────────────────────────────────────────────────
  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* ═══════════ LEFT PANEL — FORM ═══════════ */}
      <div className="w-full md:w-[420px] lg:w-[460px] flex flex-col bg-white shadow-xl z-10 shrink-0">
        {/* Header */}
        <div className="px-6 pt-5 pb-4 border-b border-gray-100 shrink-0">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 mb-3 transition"
          >
            ← Back
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Book a Ride</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            Enter locations → pick vehicle → check fare → book
          </p>
        </div>

        {/* Scrollable form area */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* ── LOCATION INPUTS ── */}
          <div className="relative">
            {/* Pickup */}
            <div className="mb-1 relative">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                Pickup
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-green-600 text-lg">
                  📍
                </span>
                <input
                  type="text"
                  placeholder="Enter pickup address"
                  value={pickupText}
                  onChange={(e) => handlePickupChange(e.target.value)}
                  onFocus={() =>
                    pickupSuggestions.length && setShowPickupDrop(true)
                  }
                  onBlur={() => setTimeout(() => setShowPickupDrop(false), 150)}
                  className="w-full pl-10 pr-9 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
                {pickupCoords && (
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500 text-sm font-bold">
                    ✓
                  </span>
                )}
              </div>
              {showPickupDrop && pickupSuggestions.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-xl z-50 max-h-52 overflow-y-auto">
                  {pickupSuggestions.map((s, i) => (
                    <button
                      key={i}
                      type="button"
                      onMouseDown={() => selectPickup(s)}
                      className="w-full text-left px-4 py-2.5 hover:bg-blue-50 border-b last:border-b-0 flex items-start gap-2 transition"
                    >
                      <span className="text-green-500 mt-0.5 shrink-0">📍</span>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-gray-900 leading-tight truncate">
                          {s.shortName}
                        </div>
                        <div className="text-xs text-gray-400 mt-0.5 truncate">
                          {s.address}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Swap button */}
            <div className="flex justify-center my-2">
              <button
                type="button"
                onClick={swapLocations}
                className="w-8 h-8 rounded-full border-2 border-gray-300 bg-white hover:bg-gray-50 flex items-center justify-center text-gray-500 hover:text-blue-600 transition font-bold text-sm shadow-sm"
                title="Swap locations"
              >
                ⇅
              </button>
            </div>

            {/* Dropoff */}
            <div className="relative">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                Drop-off
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-red-500 text-lg">
                  🎯
                </span>
                <input
                  type="text"
                  placeholder="Enter destination"
                  value={dropoffText}
                  onChange={(e) => handleDropoffChange(e.target.value)}
                  onFocus={() =>
                    dropoffSuggestions.length && setShowDropoffDrop(true)
                  }
                  onBlur={() =>
                    setTimeout(() => setShowDropoffDrop(false), 150)
                  }
                  className="w-full pl-10 pr-9 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
                {dropoffCoords && (
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500 text-sm font-bold">
                    ✓
                  </span>
                )}
              </div>
              {showDropoffDrop && dropoffSuggestions.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-xl z-50 max-h-52 overflow-y-auto">
                  {dropoffSuggestions.map((s, i) => (
                    <button
                      key={i}
                      type="button"
                      onMouseDown={() => selectDropoff(s)}
                      className="w-full text-left px-4 py-2.5 hover:bg-blue-50 border-b last:border-b-0 flex items-start gap-2 transition"
                    >
                      <span className="text-red-500 mt-0.5 shrink-0">🎯</span>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-gray-900 leading-tight truncate">
                          {s.shortName}
                        </div>
                        <div className="text-xs text-gray-400 mt-0.5 truncate">
                          {s.address}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ── STEP 2: PASSENGERS + VEHICLE (shown after both locations selected) ── */}
          {bothLocationsReady && (
            <div className="space-y-4">
              {/* Divider */}
              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-gray-100" />
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Trip details
                </span>
                <div className="flex-1 h-px bg-gray-100" />
              </div>

              {/* Passengers stepper */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Passengers
                </label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setPassengers((p) => Math.max(1, p - 1))}
                    className="w-10 h-10 rounded-full border-2 border-gray-200 text-gray-600 text-xl font-bold flex items-center justify-center hover:border-blue-400 hover:text-blue-600 transition"
                  >
                    −
                  </button>
                  <div className="flex-1 py-2.5 border border-gray-200 rounded-xl text-center text-base font-bold text-gray-900 bg-gray-50">
                    {passengers} {passengers === 1 ? "passenger" : "passengers"}
                  </div>
                  <button
                    type="button"
                    onClick={() => setPassengers((p) => Math.min(6, p + 1))}
                    className="w-10 h-10 rounded-full border-2 border-gray-200 text-gray-600 text-xl font-bold flex items-center justify-center hover:border-blue-400 hover:text-blue-600 transition"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Vehicle selector */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Select Vehicle
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {vehicleTypes.map((v) => (
                    <button
                      key={v.rideType}
                      type="button"
                      onClick={() => {
                        setSelectedVehicle(v.rideType);
                        setFareResult(null);
                        setError("");
                      }}
                      className={`p-3 rounded-xl border-2 text-left transition-all ${
                        selectedVehicle === v.rideType
                          ? "border-blue-600 bg-blue-50 shadow-sm"
                          : "border-gray-200 bg-white hover:border-gray-300"
                      }`}
                    >
                      <div className="text-2xl mb-1">{v.icon}</div>
                      <div className="font-semibold text-sm text-gray-900">
                        {v.name}
                      </div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        {v.capacity} seats
                      </div>
                      <div className="text-xs text-blue-600 font-semibold mt-1">
                        ${v.baseFare} + ${v.perKmRate}/mi
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Check Fare button */}
              <button
                type="button"
                onClick={handleCheckFare}
                disabled={!canCheckFare}
                className={`w-full py-3 rounded-xl font-semibold text-sm transition-all ${
                  canCheckFare
                    ? "bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-100"
                    : "bg-gray-100 text-gray-400 cursor-not-allowed"
                }`}
              >
                {loadingFare ? (
                  <span className="flex items-center justify-center gap-2">
                    <Spinner className="h-4 w-4" /> Calculating fare…
                  </span>
                ) : selectedVehicle ? (
                  "💰 Check Fare"
                ) : (
                  "Select a vehicle first"
                )}
              </button>

              {/* ── FARE RESULT CARD ── */}
              {fareResult && (
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-4 space-y-3">
                  {/* Header */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{fareResult.icon}</span>
                      <div>
                        <div className="font-bold text-gray-900">
                          {fareResult.name}
                        </div>
                        <div className="text-xs text-gray-500">
                          {fareResult.eta} · {fareResult.capacity} seats
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-extrabold text-blue-700">
                        ${fareResult.totalFare}
                      </div>
                      {fareResult.isSurging && (
                        <div className="text-xs text-orange-600 font-semibold">
                          ⚡ Surge ×{fareResult.surgeMultiplier}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Breakdown */}
                  <div className="border-t border-blue-200 pt-3 space-y-1.5">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                      Fare breakdown
                    </p>
                    <FareRow
                      label="Base fare"
                      value={`$${fareResult.baseFare}`}
                    />
                    <FareRow
                      label={`Distance (${routeInfo?.distanceKm ? (routeInfo.distanceKm * 0.621371).toFixed(1) : "—"} mi × $${fareResult.perKmRate}/mi)`}
                      value={`$${fareResult.distanceFare}`}
                    />
                    {fareResult.isSurging && (
                      <FareRow
                        label={`Surge multiplier`}
                        value={`×${fareResult.surgeMultiplier}`}
                        highlight
                      />
                    )}
                    <div className="flex justify-between items-center pt-2 border-t border-blue-200 mt-1">
                      <span className="text-sm font-bold text-gray-900">
                        Total
                      </span>
                      <span className="text-base font-extrabold text-blue-700">
                        ${fareResult.totalFare}
                      </span>
                    </div>
                    {fareResult.source === "db" && (
                      <p className="text-xs text-green-600 mt-1">
                        ✓ Rates set by admin
                      </p>
                    )}
                  </div>

                  {/* Route pills */}
                  {routeInfo && (
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div className="bg-white rounded-lg p-2 text-center border border-blue-100">
                        <div className="text-xs text-gray-500">Distance</div>
                        <div className="font-bold text-gray-900">
                          {routeInfo.distanceKm
                            ? (routeInfo.distanceKm * 0.621371).toFixed(1)
                            : "—"}{" "}
                          mi
                        </div>
                      </div>
                      <div className="bg-white rounded-lg p-2 text-center border border-blue-100">
                        <div className="text-xs text-gray-500">Est. time</div>
                        <div className="font-bold text-gray-900">
                          ~{routeInfo.durationMin} min
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Payment + Notes (only after fare is checked) */}
              {fareResult && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                      Payment Method
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {PAYMENT_METHODS.map((pm) => (
                        <button
                          key={pm.value}
                          type="button"
                          onClick={() => setPaymentMethod(pm.value)}
                          className={`py-2.5 rounded-xl border-2 text-center text-xs font-semibold transition ${
                            paymentMethod === pm.value
                              ? "border-blue-600 bg-blue-50 text-blue-700"
                              : "border-gray-200 text-gray-600 hover:border-gray-300 bg-white"
                          }`}
                        >
                          <div className="text-xl mb-0.5">{pm.icon}</div>
                          {pm.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                      Special Requests (optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. child seat, quiet ride…"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── ERROR ── */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3.5 text-sm text-red-700 flex items-start gap-2">
              <span className="shrink-0">⚠️</span>
              {error}
            </div>
          )}
        </div>

        {/* ── STICKY BOOK BUTTON ── */}
        <div className="px-6 py-4 border-t border-gray-100 bg-white shrink-0">
          {canBook ? (
            <button
              onClick={handleBooking}
              disabled={loading}
              className={`w-full py-3.5 rounded-xl font-semibold text-white text-base transition-all ${
                loading
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-green-600 hover:bg-green-700 active:scale-[0.98] shadow-lg shadow-green-200"
              }`}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <Spinner className="h-4 w-4" /> Booking…
                </span>
              ) : (
                `🧳 Confirm Booking — $${fareResult.totalFare}`
              )}
            </button>
          ) : (
            <button
              disabled
              className="w-full py-3.5 rounded-xl font-semibold text-sm bg-gray-100 text-gray-400 cursor-not-allowed"
            >
              {!bothLocationsReady
                ? "Enter pickup & drop-off"
                : !selectedVehicle
                  ? "Select a vehicle to continue"
                  : !fareResult
                    ? "Check fare to proceed"
                    : ""}
            </button>
          )}
        </div>
      </div>

      {/* ═══════════ RIGHT PANEL — MAP ═══════════ */}
      <div className="hidden md:block flex-1 relative">
        <MapContainer
          center={mapCenter}
          zoom={5}
          className="w-full h-full"
          zoomControl
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapController
            pickupCoords={pickupCoords}
            dropoffCoords={dropoffCoords}
          />

          {pickupCoords && (
            <Marker
              position={[pickupCoords.lat, pickupCoords.lng]}
              icon={greenIcon}
            />
          )}
          {dropoffCoords && (
            <Marker
              position={[dropoffCoords.lat, dropoffCoords.lng]}
              icon={redIcon}
            />
          )}
          {routePolyline && (
            <Polyline
              positions={routePolyline}
              pathOptions={{
                color: "#2563eb",
                weight: 4,
                opacity: 0.8,
                dashArray: "10 8",
              }}
            />
          )}
        </MapContainer>

        {/* Route info overlay at map bottom */}
        {routeInfo && (
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-white/95 backdrop-blur rounded-full shadow-xl px-6 py-2.5 flex items-center gap-4 text-sm font-semibold z-[1000] pointer-events-none">
            <span className="text-blue-700">
              📏{" "}
              {routeInfo.distanceKm
                ? (routeInfo.distanceKm * 0.621371).toFixed(1)
                : "—"}{" "}
              mi
            </span>
            <span className="w-px h-4 bg-gray-300" />
            <span className="text-purple-700">
              ⏱ ~{routeInfo.durationMin} min
            </span>
          </div>
        )}

        {/* Legend */}
        {(pickupCoords || dropoffCoords) && (
          <div className="absolute top-4 right-4 bg-white rounded-xl shadow-lg p-3 z-[1000] space-y-1.5 text-xs font-medium">
            {pickupCoords && (
              <div className="flex items-center gap-2 text-gray-700">
                <span className="text-green-600">📍</span> Pickup
              </div>
            )}
            {dropoffCoords && (
              <div className="flex items-center gap-2 text-gray-700">
                <span className="text-red-500">🎯</span> Drop-off
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// ── FareRow helper ────────────────────────────────────────────────────────────
function FareRow({ label, value, highlight = false }) {
  return (
    <div className="flex justify-between items-center text-sm">
      <span className="text-gray-500">{label}</span>
      <span
        className={`font-semibold ${highlight ? "text-orange-600" : "text-gray-800"}`}
      >
        {value}
      </span>
    </div>
  );
}

export default BookRide;
