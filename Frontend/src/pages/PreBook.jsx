import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import {
  MapPin,
  Navigation,
  Calendar,
  Clock,
  Users,
  ArrowLeftRight,
  CheckCircle,
  ChevronRight,
  AlertCircle,
  Car,
  Zap,
  Route,
} from "lucide-react";
import {
  calculateRideFare,
  formatCurrency,
  formatDuration,
} from "../utils/fareCalculator";
import { useBooking } from "../context/BookingContext";
import { bookRide } from "../services/bookingService";

// ── Fix Leaflet default marker icons (Vite/webpack asset issue) ─────────────
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

const pickupIcon = new L.Icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

const dropIcon = new L.Icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

// ── Vehicle options config ───────────────────────────────────────────────────
const VEHICLE_OPTIONS = [
  {
    type: "economy",
    label: "Economy",
    icon: "🚗",
    description: "Affordable & convenient",
    capacity: 4,
    eta: "3–5 min",
  },
  {
    type: "premium",
    label: "Premium",
    icon: "🚙",
    description: "Comfort & style",
    capacity: 4,
    eta: "5–8 min",
  },
  {
    type: "xl",
    label: "XL",
    icon: "🚐",
    description: "Space for groups",
    capacity: 7,
    eta: "7–12 min",
  },
];

// ── Map auto-fit helper ───────────────────────────────────────────────────────
function MapFitBounds({ pickupCoords, dropCoords }) {
  const map = useMap();
  useEffect(() => {
    if (pickupCoords && dropCoords) {
      map.fitBounds(
        [
          [pickupCoords.lat, pickupCoords.lng],
          [dropCoords.lat, dropCoords.lng],
        ],
        { padding: [50, 50] },
      );
    } else if (pickupCoords) {
      map.setView([pickupCoords.lat, pickupCoords.lng], 14);
    }
  }, [pickupCoords, dropCoords, map]);
  return null;
}

// ── OSM Nominatim search ──────────────────────────────────────────────────────
async function searchOSM(query) {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
        query,
      )}&countrycodes=us&limit=5`,
      { headers: { "Accept-Language": "en" } },
    );
    return res.ok ? res.json() : [];
  } catch {
    return [];
  }
}

// ── Helpers ────────────────────────────────────────────────────────────────────
const getTodayDate = () => new Date().toISOString().split("T")[0];

function getMinTime(date) {
  if (date === getTodayDate()) {
    const now = new Date();
    now.setMinutes(now.getMinutes() + 30);
    return now.toTimeString().slice(0, 5);
  }
  return "00:00";
}

// ── Main component ─────────────────────────────────────────────────────────────
const PreBook = () => {
  const navigate = useNavigate();
  const { updateBookingData, updateFareData } = useBooking();

  // Location inputs
  const [pickup, setPickup] = useState("");
  const [drop, setDrop] = useState("");
  const [pickupCoords, setPickupCoords] = useState(null); // { lat, lng }
  const [dropCoords, setDropCoords] = useState(null);
  const [pickupSuggestions, setPickupSuggestions] = useState([]);
  const [dropSuggestions, setDropSuggestions] = useState([]);
  const [showPickupList, setShowPickupList] = useState(false);
  const [showDropList, setShowDropList] = useState(false);
  const [searching, setSearching] = useState({ pickup: false, drop: false });

  // Schedule
  const [scheduleDate, setScheduleDate] = useState("");
  const [scheduleTime, setScheduleTime] = useState("");
  const [passengers, setPassengers] = useState(1);

  // Fare & vehicle
  const [fares, setFares] = useState(null); // { economy: {…}, premium: {…}, xl: {…} }
  const [routeDistance, setRouteDistance] = useState(null);
  const [routeDuration, setRouteDuration] = useState(null);
  const [selectedVehicle, setSelectedVehicle] = useState(null);

  // Booking state
  const [booking, setBooking] = useState(false);
  const [bookingDone, setBookingDone] = useState(false);
  const [bookingRef, setBookingRef] = useState(null);
  const [error, setError] = useState("");

  // Debounce timers
  const pickupTimer = useRef(null);
  const dropTimer = useRef(null);

  // ── Location search handlers ─────────────────────────────────────────────
  const handlePickupChange = (val) => {
    setPickup(val);
    setPickupCoords(null);
    setFares(null);
    clearTimeout(pickupTimer.current);
    if (val.length > 2) {
      setSearching((s) => ({ ...s, pickup: true }));
      pickupTimer.current = setTimeout(async () => {
        const results = await searchOSM(val);
        setPickupSuggestions(results);
        setShowPickupList(true);
        setSearching((s) => ({ ...s, pickup: false }));
      }, 450);
    } else {
      setPickupSuggestions([]);
      setShowPickupList(false);
    }
  };

  const handleDropChange = (val) => {
    setDrop(val);
    setDropCoords(null);
    setFares(null);
    clearTimeout(dropTimer.current);
    if (val.length > 2) {
      setSearching((s) => ({ ...s, drop: true }));
      dropTimer.current = setTimeout(async () => {
        const results = await searchOSM(val);
        setDropSuggestions(results);
        setShowDropList(true);
        setSearching((s) => ({ ...s, drop: false }));
      }, 450);
    } else {
      setDropSuggestions([]);
      setShowDropList(false);
    }
  };

  const selectPickup = (item) => {
    setPickup(item.display_name);
    setPickupCoords({ lat: parseFloat(item.lat), lng: parseFloat(item.lon) });
    setPickupSuggestions([]);
    setShowPickupList(false);
  };

  const selectDrop = (item) => {
    setDrop(item.display_name);
    setDropCoords({ lat: parseFloat(item.lat), lng: parseFloat(item.lon) });
    setDropSuggestions([]);
    setShowDropList(false);
  };

  const swapLocations = () => {
    const tempText = pickup;
    const tempCoords = pickupCoords;
    setPickup(drop);
    setPickupCoords(dropCoords);
    setDrop(tempText);
    setDropCoords(tempCoords);
    setFares(null);
    setSelectedVehicle(null);
  };

  // ── Fare calculation when both coords are ready ──────────────────────────
  useEffect(() => {
    if (pickupCoords && dropCoords) {
      const computed = {};
      let dist = 0;
      let dur = 0;
      VEHICLE_OPTIONS.forEach((v) => {
        try {
          const result = calculateRideFare(pickupCoords, dropCoords, v.type);
          computed[v.type] = result;
          dist = result.distance;
          dur = result.duration;
        } catch {
          // skip invalid type
        }
      });
      setFares(computed);
      setRouteDistance(dist);
      setRouteDuration(dur);
      setSelectedVehicle(null);
    } else {
      setFares(null);
    }
  }, [pickupCoords, dropCoords]);

  // ── Confirm pre-booking ──────────────────────────────────────────────────
  const handleConfirmBooking = async () => {
    setError("");
    if (!pickupCoords) {
      setError("Please select a valid pickup location from the suggestions.");
      return;
    }
    if (!dropCoords) {
      setError("Please select a valid drop location from the suggestions.");
      return;
    }
    if (!selectedVehicle) {
      setError("Please select a vehicle type.");
      return;
    }
    if (!scheduleDate || !scheduleTime) {
      setError("Please select a scheduled date and time.");
      return;
    }

    const scheduledDateTime = new Date(`${scheduleDate}T${scheduleTime}`);
    const now = new Date();
    now.setMinutes(now.getMinutes() + 20);
    if (scheduledDateTime < now) {
      setError("Scheduled time must be at least 20 minutes from now.");
      return;
    }

    const fareResult = fares[selectedVehicle];

    updateBookingData({
      pickupLocation: {
        address: pickup,
        latitude: pickupCoords.lat,
        longitude: pickupCoords.lng,
      },
      dropoffLocation: {
        address: drop,
        latitude: dropCoords.lat,
        longitude: dropCoords.lng,
      },
      rideType: selectedVehicle,
      passengers,
      scheduledTime: scheduledDateTime.toISOString(),
      totalFare: fareResult.totalFare,
      distance: fareResult.distance,
      duration: fareResult.duration,
    });

    updateFareData({
      baseFare: fareResult.baseFare,
      distanceFare: fareResult.distanceFare,
      timeFare: fareResult.timeFare,
      totalFare: fareResult.totalFare,
      surgeMultiplier: fareResult.surgeMultiplier,
    });

    setBooking(true);
    try {
      const result = await bookRide({
        pickupLocation: {
          address: pickup,
          latitude: pickupCoords.lat,
          longitude: pickupCoords.lng,
        },
        dropoffLocation: {
          address: drop,
          latitude: dropCoords.lat,
          longitude: dropCoords.lng,
        },
        rideType: selectedVehicle,
        passengers,
        scheduledTime: scheduledDateTime.toISOString(),
        totalFare: fareResult.totalFare,
        distance: fareResult.distance,
        duration: fareResult.duration,
        paymentMethod: "cash",
      });
      setBookingRef(result?.data?.booking?._id || "PRE-" + Date.now());
      setBookingDone(true);
    } catch (err) {
      setError(
        err?.response?.data?.message || "Booking failed. Please try again.",
      );
    } finally {
      setBooking(false);
    }
  };

  // ── Booking success screen ────────────────────────────────────────────────
  if (bookingDone) {
    const fareResult = fares?.[selectedVehicle];
    const vehicle = VEHICLE_OPTIONS.find((v) => v.type === selectedVehicle);
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8 text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
            <CheckCircle className="w-10 h-10 text-green-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Ride Pre-Booked!
          </h2>
          <p className="text-gray-500 mb-6">
            Your {vehicle?.label} has been scheduled successfully.
          </p>

          <div className="bg-gray-50 rounded-xl p-4 text-left space-y-3 mb-6">
            {bookingRef && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Booking Ref</span>
                <span className="font-mono font-semibold text-gray-800 text-xs">
                  {bookingRef}
                </span>
              </div>
            )}
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Pickup</span>
              <span className="font-medium text-gray-800 max-w-[55%] text-right text-xs">
                {pickup.split(",").slice(0, 2).join(",")}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Drop</span>
              <span className="font-medium text-gray-800 max-w-[55%] text-right text-xs">
                {drop.split(",").slice(0, 2).join(",")}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Scheduled</span>
              <span className="font-medium text-gray-800">
                {new Date(`${scheduleDate}T${scheduleTime}`).toLocaleString(
                  "en-US",
                  {
                    dateStyle: "medium",
                    timeStyle: "short",
                  },
                )}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Vehicle</span>
              <span className="font-medium text-gray-800">
                {vehicle?.icon} {vehicle?.label}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Distance</span>
              <span className="font-medium text-gray-800">
                {routeDistance ? (routeDistance * 0.621371).toFixed(1) : "—"} mi
              </span>
            </div>
            {fareResult && (
              <div className="flex justify-between border-t pt-3 mt-1">
                <span className="font-semibold text-gray-700">Total Fare</span>
                <span className="font-bold text-xl text-green-600">
                  {formatCurrency(fareResult.totalFare)}
                </span>
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => navigate("/user/rides")}
              className="flex-1 bg-black text-white py-3 rounded-xl font-semibold hover:bg-gray-800 transition-colors"
            >
              View My Rides
            </button>
            <button
              onClick={() => {
                setBookingDone(false);
                setPickup("");
                setDrop("");
                setPickupCoords(null);
                setDropCoords(null);
                setFares(null);
                setSelectedVehicle(null);
                setScheduleDate("");
                setScheduleTime("");
                setPassengers(1);
              }}
              className="flex-1 border border-gray-200 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
            >
              Book Another
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Main booking UI ───────────────────────────────────────────────────────
  const mapCenter = pickupCoords
    ? [pickupCoords.lat, pickupCoords.lng]
    : [39.8283, -98.5795]; // USA center

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center gap-3">
          <div className="w-9 h-9 bg-black rounded-xl flex items-center justify-center">
            <Calendar className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Pre-Book a Ride</h1>
            <p className="text-sm text-gray-500">
              Schedule your ride in advance — up to 30 days ahead
            </p>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* ── LEFT PANEL: Form ──────────────────────────────────────────── */}
          <div className="space-y-4">
            {/* Location card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <h2 className="text-base font-semibold text-gray-800 mb-4">
                Where are you going?
              </h2>

              {/* Pickup */}
              <div className="relative mb-3">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1.5">
                  Pickup Location
                </label>
                <div className="flex items-center gap-2.5 border border-gray-200 rounded-xl px-3 py-2.5 focus-within:border-black transition-colors bg-white">
                  <div className="w-2.5 h-2.5 rounded-full bg-green-500 flex-shrink-0" />
                  <input
                    className="flex-1 text-sm text-gray-800 outline-none placeholder-gray-400"
                    placeholder="Enter pickup address..."
                    value={pickup}
                    onChange={(e) => handlePickupChange(e.target.value)}
                    onFocus={() =>
                      pickupSuggestions.length && setShowPickupList(true)
                    }
                  />
                  {searching.pickup && (
                    <div className="w-4 h-4 border-2 border-gray-300 border-t-black rounded-full animate-spin flex-shrink-0" />
                  )}
                </div>
                {showPickupList && pickupSuggestions.length > 0 && (
                  <div className="absolute z-50 w-full bg-white border border-gray-200 rounded-xl shadow-lg mt-1 overflow-hidden">
                    {pickupSuggestions.map((item) => (
                      <button
                        key={item.place_id}
                        className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 flex items-start gap-2.5 border-b border-gray-50 last:border-0"
                        onMouseDown={() => selectPickup(item)}
                      >
                        <MapPin className="w-3.5 h-3.5 text-gray-400 mt-0.5 flex-shrink-0" />
                        <span className="line-clamp-2">
                          {item.display_name}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Swap button */}
              <div className="flex justify-center my-1">
                <button
                  onClick={swapLocations}
                  className="p-2 rounded-full border border-gray-200 hover:bg-gray-50 hover:border-gray-300 transition-all group"
                  title="Swap locations"
                >
                  <ArrowLeftRight className="w-4 h-4 text-gray-400 group-hover:text-gray-700 transition-colors" />
                </button>
              </div>

              {/* Drop */}
              <div className="relative mt-1">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1.5">
                  Drop Location
                </label>
                <div className="flex items-center gap-2.5 border border-gray-200 rounded-xl px-3 py-2.5 focus-within:border-black transition-colors bg-white">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500 flex-shrink-0" />
                  <input
                    className="flex-1 text-sm text-gray-800 outline-none placeholder-gray-400"
                    placeholder="Enter destination address..."
                    value={drop}
                    onChange={(e) => handleDropChange(e.target.value)}
                    onFocus={() =>
                      dropSuggestions.length && setShowDropList(true)
                    }
                  />
                  {searching.drop && (
                    <div className="w-4 h-4 border-2 border-gray-300 border-t-black rounded-full animate-spin flex-shrink-0" />
                  )}
                </div>
                {showDropList && dropSuggestions.length > 0 && (
                  <div className="absolute z-50 w-full bg-white border border-gray-200 rounded-xl shadow-lg mt-1 overflow-hidden">
                    {dropSuggestions.map((item) => (
                      <button
                        key={item.place_id}
                        className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 flex items-start gap-2.5 border-b border-gray-50 last:border-0"
                        onMouseDown={() => selectDrop(item)}
                      >
                        <MapPin className="w-3.5 h-3.5 text-gray-400 mt-0.5 flex-shrink-0" />
                        <span className="line-clamp-2">
                          {item.display_name}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Schedule card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <h2 className="text-base font-semibold text-gray-800 mb-4">
                Schedule Your Ride
              </h2>
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1.5">
                    <Calendar className="w-3 h-3 inline mr-1" />
                    Date
                  </label>
                  <input
                    type="date"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-800 outline-none focus:border-black transition-colors"
                    value={scheduleDate}
                    min={getTodayDate()}
                    max={
                      new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
                        .toISOString()
                        .split("T")[0]
                    }
                    onChange={(e) => {
                      setScheduleDate(e.target.value);
                      setScheduleTime("");
                    }}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1.5">
                    <Clock className="w-3 h-3 inline mr-1" />
                    Time
                  </label>
                  <input
                    type="time"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-800 outline-none focus:border-black transition-colors disabled:opacity-50"
                    value={scheduleTime}
                    min={scheduleDate ? getMinTime(scheduleDate) : undefined}
                    disabled={!scheduleDate}
                    onChange={(e) => setScheduleTime(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1.5">
                  <Users className="w-3 h-3 inline mr-1" />
                  Passengers
                </label>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setPassengers(Math.max(1, passengers - 1))}
                    className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-50 font-bold transition-colors"
                  >
                    −
                  </button>
                  <span className="text-gray-800 font-semibold w-6 text-center">
                    {passengers}
                  </span>
                  <button
                    onClick={() => setPassengers(Math.min(7, passengers + 1))}
                    className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-50 font-bold transition-colors"
                  >
                    +
                  </button>
                  <span className="text-sm text-gray-400 ml-1">
                    {passengers === 1 ? "passenger" : "passengers"}
                  </span>
                </div>
              </div>
            </div>

            {/* Route summary */}
            {pickupCoords && dropCoords && routeDistance !== null && (
              <div className="bg-black text-white rounded-2xl p-4 flex items-center gap-4">
                <div className="flex items-center gap-1.5 flex-1">
                  <Route className="w-4 h-4 text-gray-300" />
                  <span className="text-sm text-gray-300">Distance</span>
                  <span className="ml-auto font-bold">
                    {routeDistance
                      ? (routeDistance * 0.621371).toFixed(1)
                      : "—"}{" "}
                    mi
                  </span>
                </div>
                <div className="w-px h-8 bg-gray-700" />
                <div className="flex items-center gap-1.5 flex-1">
                  <Clock className="w-4 h-4 text-gray-300" />
                  <span className="text-sm text-gray-300">Duration</span>
                  <span className="ml-auto font-bold">
                    {formatDuration
                      ? formatDuration(routeDuration)
                      : `${routeDuration} min`}
                  </span>
                </div>
              </div>
            )}

            {/* Vehicle options */}
            {fares && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                <h2 className="text-base font-semibold text-gray-800 mb-4">
                  Choose Your Vehicle
                </h2>
                <div className="space-y-3">
                  {VEHICLE_OPTIONS.map((v) => {
                    const fare = fares[v.type];
                    if (!fare) return null;
                    const isSelected = selectedVehicle === v.type;
                    const isFull = v.capacity < passengers;
                    return (
                      <button
                        key={v.type}
                        disabled={isFull}
                        onClick={() => setSelectedVehicle(v.type)}
                        className={`w-full text-left rounded-xl border-2 p-4 transition-all ${
                          isSelected
                            ? "border-black bg-black text-white"
                            : isFull
                              ? "border-gray-100 bg-gray-50 opacity-50 cursor-not-allowed"
                              : "border-gray-100 hover:border-gray-300 bg-white"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">{v.icon}</span>
                            <div>
                              <div
                                className={`font-semibold text-sm ${
                                  isSelected ? "text-white" : "text-gray-900"
                                }`}
                              >
                                {v.label}
                              </div>
                              <div
                                className={`text-xs mt-0.5 ${
                                  isSelected ? "text-gray-300" : "text-gray-400"
                                }`}
                              >
                                {v.description} · up to {v.capacity} seats
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div
                              className={`font-bold text-base ${
                                isSelected ? "text-white" : "text-gray-900"
                              }`}
                            >
                              {formatCurrency(fare.totalFare)}
                            </div>
                            <div
                              className={`text-xs mt-0.5 ${
                                isSelected ? "text-gray-300" : "text-gray-400"
                              }`}
                            >
                              ETA {v.eta}
                            </div>
                          </div>
                        </div>

                        {/* Fare breakdown on selection */}
                        {isSelected && (
                          <div className="mt-3 pt-3 border-t border-gray-700 grid grid-cols-3 gap-2 text-xs text-gray-300">
                            <div>
                              <div className="text-gray-400">Base</div>
                              <div className="font-semibold text-white">
                                {formatCurrency(fare.baseFare)}
                              </div>
                            </div>
                            <div>
                              <div className="text-gray-400">Distance</div>
                              <div className="font-semibold text-white">
                                {formatCurrency(fare.distanceFare)}
                              </div>
                            </div>
                            <div>
                              <div className="text-gray-400">Time</div>
                              <div className="font-semibold text-white">
                                {formatCurrency(fare.timeFare)}
                              </div>
                            </div>
                            {fare.surgeMultiplier > 1 && (
                              <div className="col-span-3 mt-1 flex items-center gap-1 text-yellow-300">
                                <Zap className="w-3 h-3" />
                                <span>
                                  Surge ×{fare.surgeMultiplier.toFixed(2)}{" "}
                                  applied
                                </span>
                              </div>
                            )}
                          </div>
                        )}

                        {isFull && (
                          <div className="mt-1 text-xs text-red-400">
                            Not enough seats for {passengers} passengers
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Error message */}
            {error && (
              <div className="flex items-start gap-2.5 bg-red-50 border border-red-100 rounded-xl p-4">
                <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            {/* Confirm button */}
            <button
              onClick={handleConfirmBooking}
              disabled={
                booking || !selectedVehicle || !scheduleDate || !scheduleTime
              }
              className="w-full bg-black text-white py-4 rounded-2xl font-semibold text-base flex items-center justify-center gap-2 hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              {booking ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Confirming...
                </>
              ) : (
                <>
                  <CheckCircle className="w-5 h-5" />
                  Confirm Pre-Booking
                  {selectedVehicle && fares?.[selectedVehicle] && (
                    <span className="ml-auto bg-white/20 px-2.5 py-0.5 rounded-full text-sm">
                      {formatCurrency(fares[selectedVehicle].totalFare)}
                    </span>
                  )}
                </>
              )}
            </button>
          </div>

          {/* ── RIGHT PANEL: Map ──────────────────────────────────────────── */}
          <div className="lg:sticky lg:top-6 h-fit">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
                <Navigation className="w-4 h-4 text-gray-400" />
                <span className="text-sm font-semibold text-gray-700">
                  Route Preview
                </span>
                {pickupCoords && dropCoords && (
                  <span className="ml-auto text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
                    Route set
                  </span>
                )}
              </div>

              <div style={{ height: "420px" }}>
                <MapContainer
                  center={mapCenter}
                  zoom={pickupCoords ? 12 : 5}
                  style={{ height: "100%", width: "100%" }}
                  scrollWheelZoom={true}
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  {pickupCoords && (
                    <Marker
                      position={[pickupCoords.lat, pickupCoords.lng]}
                      icon={pickupIcon}
                    />
                  )}
                  {dropCoords && (
                    <Marker
                      position={[dropCoords.lat, dropCoords.lng]}
                      icon={dropIcon}
                    />
                  )}
                  {pickupCoords && dropCoords && (
                    <Polyline
                      positions={[
                        [pickupCoords.lat, pickupCoords.lng],
                        [dropCoords.lat, dropCoords.lng],
                      ]}
                      color="#000000"
                      weight={3}
                      dashArray="8, 6"
                    />
                  )}
                  <MapFitBounds
                    pickupCoords={pickupCoords}
                    dropCoords={dropCoords}
                  />
                </MapContainer>
              </div>

              {/* Map legend */}
              <div className="px-5 py-3 border-t border-gray-100 flex items-center gap-4 text-xs text-gray-500">
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
                  Pickup
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
                  Drop
                </div>
                <div className="flex items-center gap-1.5 ml-auto">
                  <div className="w-5 h-0.5 border-t-2 border-dashed border-gray-400" />
                  Route
                </div>
              </div>
            </div>

            {/* Tip box */}
            {!pickupCoords && (
              <div className="mt-4 bg-blue-50 border border-blue-100 rounded-xl p-4 text-sm text-blue-600">
                <p className="font-semibold mb-0.5">How to pre-book</p>
                <ol className="text-blue-500 space-y-0.5 text-xs list-decimal ml-4">
                  <li>Enter pickup &amp; drop locations</li>
                  <li>Select a date and time (up to 30 days ahead)</li>
                  <li>Choose your vehicle type</li>
                  <li>Click Confirm Pre-Booking</li>
                </ol>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PreBook;
