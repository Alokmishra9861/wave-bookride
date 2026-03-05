import React, { useState, useEffect, useRef, useCallback } from "react";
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
import { useBooking } from "../../Hooks/useBooking";
import api from "../../services/api";

// ---------------------------------------------------------------------------
// Custom lightweight divIcon markers (no asset-import issues with Vite)
// ---------------------------------------------------------------------------
const makeIcon = (color, ring = "white") =>
  L.divIcon({
    html: `<span style="display:block;width:16px;height:16px;border-radius:50%;
      background:${color};border:3px solid ${ring};
      box-shadow:0 2px 8px rgba(0,0,0,.45)"></span>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
    className: "",
  });

const PICKUP_ICON = makeIcon("#2563EB");
const DROP_ICON   = makeIcon("#DC2626");

// ---------------------------------------------------------------------------
// Map sub-component: auto-fit bounds when coords change
// ---------------------------------------------------------------------------
function FitMap({ pickupCoords, dropCoords }) {
  const map = useMap();
  useEffect(() => {
    if (pickupCoords && dropCoords) {
      map.fitBounds([pickupCoords, dropCoords], { padding: [60, 60], maxZoom: 14 });
    } else if (pickupCoords) {
      map.setView(pickupCoords, 13);
    } else if (dropCoords) {
      map.setView(dropCoords, 13);
    }
  }, [pickupCoords, dropCoords, map]);
  return null;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------
const DEFAULT_CENTER = [39.8283, -98.5795]; // geographic center of USA
const DEFAULT_ZOOM   = 4;
const NOMINATIM_URL  = "https://nominatim.openstreetmap.org/search";
const OSRM_URL       = "https://router.project-osrm.org/route/v1/driving";

// ---------------------------------------------------------------------------
// API helpers
// ---------------------------------------------------------------------------
async function geocode(query) {
  const url = `${NOMINATIM_URL}?q=${encodeURIComponent(query)}&format=json&limit=6&countrycodes=us&addressdetails=1`;
  const res = await fetch(url, { headers: { "Accept-Language": "en" } });
  return res.json();
}

async function fetchRoute(pickup, drop) {
  const url = `${OSRM_URL}/${pickup[1]},${pickup[0]};${drop[1]},${drop[0]}?overview=full&geometries=geojson`;
  const res = await fetch(url);
  const json = await res.json();
  if (!json.routes?.length) throw new Error("No route found");
  const route = json.routes[0];
  const coords = route.geometry.coordinates.map(([lon, lat]) => [lat, lon]);
  return {
    coords,
    distanceKm: Math.round((route.distance / 1000) * 10) / 10,
    durationMin: Math.ceil(route.duration / 60),
  };
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------
export default function BookRide() {
  const navigate = useNavigate();
  const { updateBookingData, setFareData, setLoading: setGlobalLoading } =
    useBooking();

  // --- address state -------------------------------------------------------
  const [pickupText,   setPickupText]   = useState("");
  const [dropText,     setDropText]     = useState("");
  const [pickupCoords, setPickupCoords] = useState(null); // [lat, lng]
  const [dropCoords,   setDropCoords]   = useState(null);

  // --- suggestions ---------------------------------------------------------
  const [pickupSugg, setPickupSugg] = useState([]);
  const [dropSugg,   setDropSugg]   = useState([]);
  const [activeSugg, setActiveSugg] = useState(null); // "pickup" | "drop"

  // --- route & pricing -----------------------------------------------------
  const [routeCoords,  setRouteCoords]  = useState([]);
  const [distanceKm,   setDistanceKm]   = useState(null);
  const [durationMin,  setDurationMin]  = useState(null);
  const [pricingRate,  setPricingRate]  = useState(null);
  const [vehicleTypes, setVehicleTypes] = useState([]);
  const [rideOptions,  setRideOptions]  = useState([]);

  // --- form controls -------------------------------------------------------
  const [selectedVehicle, setSelectedVehicle] = useState("car");
  const [passengers,      setPassengers]      = useState(1);
  const [pickupTime,      setPickupTime]       = useState("now");
  const [scheduleTime,    setScheduleTime]     = useState("");
  const [paymentMethod,   setPaymentMethod]    = useState("cash");

  // --- ui state ------------------------------------------------------------
  const [step,           setStep]           = useState("form"); // form | results
  const [errors,         setErrors]         = useState({});
  const [routeLoading,   setRouteLoading]   = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [apiError,       setApiError]       = useState("");

  const debounceRef = useRef({});

  // ── Fetch pricing from backend on mount ──────────────────────────────────
  useEffect(() => {
    api.get("/pricing/rates")
      .then((r) => {
        setPricingRate({
          baseFare:   r.data.data.baseFare,
          pricePerKm: r.data.data.pricePerKm,
          surge:      r.data.data.surge,
        });
        setVehicleTypes(r.data.data.vehicleTypes || []);
        setSelectedVehicle(r.data.data.vehicleTypes?.[0]?.id || "car");
      })
      .catch(() => {
        setPricingRate({ baseFare: 5.0, pricePerKm: 1.2, surge: 1.0 });
        setVehicleTypes([
          { id: "car",   name: "Car",   icon: "🚗", description: "Standard 4-seater", capacity: 4, multiplier: 1.0  },
          { id: "sedan", name: "Sedan", icon: "🚙", description: "Comfortable sedan",  capacity: 4, multiplier: 1.3  },
          { id: "bike",  name: "Bike",  icon: "🏍️", description: "Fast & affordable",  capacity: 1, multiplier: 0.55 },
        ]);
      });
  }, []);

  // ── Debounced Nominatim suggestions ──────────────────────────────────────
  const querySuggestions = useCallback((field, value) => {
    clearTimeout(debounceRef.current[field]);
    if (value.length < 3) {
      field === "pickup" ? setPickupSugg([]) : setDropSugg([]);
      return;
    }
    debounceRef.current[field] = setTimeout(async () => {
      try {
        const results = await geocode(value);
        const trimmed = results.slice(0, 6).map((r) => ({
          label: r.display_name,
          lat: parseFloat(r.lat),
          lon: parseFloat(r.lon),
        }));
        field === "pickup" ? setPickupSugg(trimmed) : setDropSugg(trimmed);
      } catch { /* silent */ }
    }, 380);
  }, []);

  const handlePickupInput = (val) => {
    setPickupText(val);
    setPickupCoords(null);
    setRouteCoords([]);
    setDistanceKm(null);
    setDurationMin(null);
    setActiveSugg("pickup");
    querySuggestions("pickup", val);
  };

  const handleDropInput = (val) => {
    setDropText(val);
    setDropCoords(null);
    setRouteCoords([]);
    setDistanceKm(null);
    setDurationMin(null);
    setActiveSugg("drop");
    querySuggestions("drop", val);
  };

  const selectSugg = (field, item) => {
    if (field === "pickup") {
      setPickupText(item.label);
      setPickupCoords([item.lat, item.lon]);
      setPickupSugg([]);
    } else {
      setDropText(item.label);
      setDropCoords([item.lat, item.lon]);
      setDropSugg([]);
    }
    setActiveSugg(null);
  };

  // ── Fetch OSRM route when both coords ready ───────────────────────────────
  useEffect(() => {
    if (!pickupCoords || !dropCoords) return;
    setRouteLoading(true);
    setRouteCoords([]);
    fetchRoute(pickupCoords, dropCoords)
      .then(({ coords, distanceKm: d, durationMin: dur }) => {
        setRouteCoords(coords);
        setDistanceKm(d);
        setDurationMin(dur);
        setErrors((e) => ({ ...e, drop: undefined }));
      })
      .catch(() =>
        setErrors((e) => ({ ...e, drop: "Could not calculate route." }))
      )
      .finally(() => setRouteLoading(false));
  }, [pickupCoords, dropCoords]);

  // ── Fare calculation ──────────────────────────────────────────────────────
  const calcFare = (vehicle, dist) => {
    if (!pricingRate || dist == null) return null;
    const { baseFare, pricePerKm, surge } = pricingRate;
    return (
      Math.round(
        (baseFare + dist * pricePerKm) * surge * vehicle.multiplier * 100
      ) / 100
    );
  };

  const handleSwap = () => {
    const [t, c] = [pickupText, pickupCoords];
    setPickupText(dropText);
    setPickupCoords(dropCoords);
    setDropText(t);
    setDropCoords(c);
  };

  const validate = () => {
    const e = {};
    if (!pickupText.trim()) e.pickup = "Pickup required";
    if (!dropText.trim())   e.drop   = "Drop-off required";
    if (!pickupCoords)      e.pickup = "Select a pickup from suggestions";
    if (!dropCoords)        e.drop   = "Select a drop-off from suggestions";
    if (pickupTime === "schedule" && !scheduleTime)
      e.schedule = "Select a time";
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleSearch = () => {
    if (!validate()) return;
    const options = vehicleTypes
      .filter((v) => v.capacity >= passengers)
      .map((v) => ({
        ...v,
        fare: calcFare(v, distanceKm),
        eta: Math.floor(Math.random() * 5) + 2,
      }));
    setRideOptions(options);
    setSelectedVehicle(options[0]?.id || "car");
    setFareData({
      baseFare:        pricingRate?.baseFare || 0,
      distanceFare:    options[0]?.fare || 0,
      totalFare:       options[0]?.fare || 0,
      distance:        distanceKm,
      duration:        durationMin,
      surgeMultiplier: pricingRate?.surge || 1,
    });
    setStep("results");
  };

  const handleBook = async () => {
    const chosen = rideOptions.find((v) => v.id === selectedVehicle);
    if (!chosen) return;
    setBookingLoading(true);
    setApiError("");
    try {
      const payload = {
        pickupLocation:  pickupText,
        dropoffLocation: dropText,
        rideType:        chosen.id,
        passengers,
        totalFare:       chosen.fare,
        paymentMethod,
        scheduledTime:   pickupTime === "schedule" ? scheduleTime : null,
      };
      const res = await api.post("/bookings", payload);
      updateBookingData({
        ...payload,
        bookingId: res.data?.data?.booking?._id,
      });
      navigate("/user/activity");
    } catch (err) {
      setApiError(
        err.response?.data?.message || "Booking failed. Please try again."
      );
    } finally {
      setBookingLoading(false);
    }
  };

  const getMinDateTime = () => {
    const d = new Date();
    d.setMinutes(d.getMinutes() + 15);
    return d.toISOString().slice(0, 16);
  };

  const chosenVehicle = rideOptions.find((v) => v.id === selectedVehicle);
  const carVehicle    = vehicleTypes.find((v) => v.id === "car") || { multiplier: 1 };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="h-screen flex flex-col bg-slate-50 overflow-hidden">
      {/* Top bar */}
      <div className="bg-white border-b border-slate-200 px-6 py-3.5 flex items-center gap-3 shadow-sm flex-shrink-0 z-10">
        <span className="text-2xl">🌊</span>
        <h1 className="text-lg font-bold text-slate-900">Book a Ride</h1>
        {routeLoading && (
          <span className="ml-auto text-xs text-blue-600 font-semibold animate-pulse flex items-center gap-1.5">
            <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4l3-3-3-3v4A8 8 0 014 12z" />
            </svg>
            Calculating route…
          </span>
        )}
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* ══ Sidebar ══════════════════════════════════════════════════════ */}
        <div className="w-full lg:w-[400px] xl:w-[420px] flex-shrink-0 bg-white border-r border-slate-200 overflow-y-auto">
          <div className="p-5 space-y-4">

            {/* ── FORM STEP ─────────────────────────────────────────────── */}
            {step === "form" && (
              <>
                {/* Pickup */}
                <div className="relative">
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                    Pickup
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-blue-600 ring-2 ring-blue-200" />
                    <input
                      value={pickupText}
                      onChange={(e) => handlePickupInput(e.target.value)}
                      onFocus={() => setActiveSugg("pickup")}
                      placeholder="Search pickup address…"
                      className={`w-full pl-8 pr-9 py-3 text-sm rounded-xl border-2 transition outline-none font-medium ${
                        errors.pickup
                          ? "border-red-400 bg-red-50"
                          : "border-slate-200 bg-slate-50 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                      }`}
                    />
                    {pickupCoords && (
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-green-100 flex items-center justify-center text-green-600 text-xs font-bold">✓</span>
                    )}
                  </div>
                  {errors.pickup && (
                    <p className="text-[11px] text-red-500 mt-1">{errors.pickup}</p>
                  )}
                  {activeSugg === "pickup" && pickupSugg.length > 0 && (
                    <div className="absolute z-30 top-full left-0 right-0 mt-1 bg-white rounded-xl border border-slate-200 shadow-2xl max-h-52 overflow-y-auto">
                      {pickupSugg.map((s, i) => (
                        <button
                          key={i}
                          onMouseDown={() => selectSugg("pickup", s)}
                          className="w-full text-left px-4 py-2.5 hover:bg-blue-50 text-sm border-b border-slate-100 last:border-none flex items-start gap-2.5 transition"
                        >
                          <span className="text-blue-500 flex-shrink-0 mt-0.5">📍</span>
                          <span className="text-slate-700 leading-snug line-clamp-2">{s.label}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Swap */}
                <div className="flex items-center gap-2 my-1">
                  <div className="flex-1 border-t border-dashed border-slate-200" />
                  <button
                    onClick={handleSwap}
                    className="w-8 h-8 flex items-center justify-center rounded-full border-2 border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 text-slate-500 transition shadow-sm"
                  >
                    ⇅
                  </button>
                  <div className="flex-1 border-t border-dashed border-slate-200" />
                </div>

                {/* Drop */}
                <div className="relative">
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                    Drop-off
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-red-500 ring-2 ring-red-200" />
                    <input
                      value={dropText}
                      onChange={(e) => handleDropInput(e.target.value)}
                      onFocus={() => setActiveSugg("drop")}
                      placeholder="Search drop-off address…"
                      className={`w-full pl-8 pr-9 py-3 text-sm rounded-xl border-2 transition outline-none font-medium ${
                        errors.drop
                          ? "border-red-400 bg-red-50"
                          : "border-slate-200 bg-slate-50 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                      }`}
                    />
                    {dropCoords && (
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-green-100 flex items-center justify-center text-green-600 text-xs font-bold">✓</span>
                    )}
                  </div>
                  {errors.drop && (
                    <p className="text-[11px] text-red-500 mt-1">{errors.drop}</p>
                  )}
                  {activeSugg === "drop" && dropSugg.length > 0 && (
                    <div className="absolute z-30 top-full left-0 right-0 mt-1 bg-white rounded-xl border border-slate-200 shadow-2xl max-h-52 overflow-y-auto">
                      {dropSugg.map((s, i) => (
                        <button
                          key={i}
                          onMouseDown={() => selectSugg("drop", s)}
                          className="w-full text-left px-4 py-2.5 hover:bg-red-50 text-sm border-b border-slate-100 last:border-none flex items-start gap-2.5 transition"
                        >
                          <span className="text-red-500 flex-shrink-0 mt-0.5">🎯</span>
                          <span className="text-slate-700 leading-snug line-clamp-2">{s.label}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Route summary pill */}
                {distanceKm != null && (
                  <div className="flex items-center gap-3 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl px-4 py-3 text-white text-sm font-semibold shadow-md shadow-blue-500/20">
                    <span>📏 {distanceKm} km</span>
                    <span className="opacity-40">•</span>
                    <span>⏱ ~{durationMin} min</span>
                    <span className="opacity-40">•</span>
                    <span>
                      from ${calcFare(carVehicle, distanceKm)?.toFixed(2) ?? "—"}
                    </span>
                  </div>
                )}

                {/* Vehicle picker */}
                {vehicleTypes.length > 0 && (
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">
                      Vehicle Type
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {vehicleTypes.map((v) => {
                        const fare    = calcFare(v, distanceKm);
                        const disabled = v.capacity < passengers;
                        return (
                          <button
                            key={v.id}
                            onClick={() => !disabled && setSelectedVehicle(v.id)}
                            disabled={disabled}
                            className={`relative py-3 px-2 rounded-xl border-2 text-center transition ${
                              selectedVehicle === v.id
                                ? "border-blue-600 bg-blue-50 shadow-sm"
                                : "border-slate-200 bg-white hover:border-slate-300"
                            } ${disabled ? "opacity-40 cursor-not-allowed" : "cursor-pointer"}`}
                          >
                            <span className="text-3xl">{v.icon}</span>
                            <p className="text-xs font-bold mt-1 text-slate-800">{v.name}</p>
                            <p className="text-[10px] text-slate-400 leading-tight">{v.description}</p>
                            {fare != null && (
                              <p className="text-xs font-bold text-blue-600 mt-1">${fare.toFixed(2)}</p>
                            )}
                            {selectedVehicle === v.id && (
                              <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-blue-600 flex items-center justify-center text-white text-[9px] font-bold">✓</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* When + Passengers */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">When</label>
                    <div className="flex gap-1.5">
                      {[
                        { v: "now",      label: "Now",   icon: "⚡" },
                        { v: "schedule", label: "Later", icon: "🕐" },
                      ].map((opt) => (
                        <button
                          key={opt.v}
                          onClick={() => setPickupTime(opt.v)}
                          className={`flex-1 py-2 text-[11px] font-bold rounded-lg border-2 transition ${
                            pickupTime === opt.v
                              ? "border-blue-600 bg-blue-50 text-blue-700"
                              : "border-slate-200 text-slate-600 hover:border-slate-300"
                          }`}
                        >
                          {opt.icon} {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">Pax</label>
                    <select
                      value={passengers}
                      onChange={(e) => setPassengers(+e.target.value)}
                      className="w-full border-2 border-slate-200 rounded-lg py-2 px-3 text-sm bg-white focus:outline-none focus:border-blue-500 font-medium"
                    >
                      {[1, 2, 3, 4].map((n) => (
                        <option key={n} value={n}>{n} pax</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Scheduled time */}
                {pickupTime === "schedule" && (
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Pickup Time</label>
                    <input
                      type="datetime-local"
                      value={scheduleTime}
                      onChange={(e) => setScheduleTime(e.target.value)}
                      min={getMinDateTime()}
                      className="w-full border-2 border-slate-200 rounded-xl py-2.5 px-3 text-sm focus:outline-none focus:border-blue-500"
                    />
                    {errors.schedule && <p className="text-[11px] text-red-500 mt-1">{errors.schedule}</p>}
                  </div>
                )}

                {/* CTA */}
                <button
                  onClick={handleSearch}
                  disabled={!pickupCoords || !dropCoords || routeLoading}
                  className="w-full py-3.5 rounded-xl text-sm font-bold
                    bg-gradient-to-r from-blue-600 to-indigo-600 text-white
                    shadow-lg shadow-blue-500/25
                    hover:from-blue-700 hover:to-indigo-700
                    disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  {routeLoading ? "Calculating route…" : "See Available Rides →"}
                </button>
              </>
            )}

            {/* ── RESULTS STEP ─────────────────────────────────────────── */}
            {step === "results" && (
              <>
                <button
                  onClick={() => setStep("form")}
                  className="flex items-center gap-1 text-sm text-blue-600 font-semibold hover:underline"
                >
                  ← Edit trip
                </button>

                {/* Route card */}
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-600 flex-shrink-0" />
                    <span className="text-slate-700 line-clamp-1 font-medium">{pickupText}</span>
                  </div>
                  <div className="ml-1.5 pl-3.5 border-l-2 border-dashed border-slate-300 text-[11px] text-slate-400 py-0.5">
                    {distanceKm} km · ~{durationMin} min
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500 flex-shrink-0" />
                    <span className="text-slate-700 line-clamp-1 font-medium">{dropText}</span>
                  </div>
                </div>

                {/* Vehicle cards */}
                <div>
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">Choose Vehicle</p>
                  <div className="space-y-2">
                    {rideOptions.map((v) => (
                      <button
                        key={v.id}
                        onClick={() => setSelectedVehicle(v.id)}
                        className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 text-left transition ${
                          selectedVehicle === v.id
                            ? "border-blue-600 bg-blue-50 shadow-sm"
                            : "border-slate-200 bg-white hover:border-slate-300"
                        }`}
                      >
                        <span className="text-4xl">{v.icon}</span>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-slate-900">{v.name}</p>
                          <p className="text-xs text-slate-400">{v.description} · {v.capacity} seats · ETA {v.eta} min</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xl font-extrabold text-slate-900">${v.fare?.toFixed(2)}</p>
                          {pricingRate?.surge > 1 && (
                            <p className="text-[10px] text-orange-500 font-semibold">{pricingRate.surge}× surge</p>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Payment */}
                <div>
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">Payment</p>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { v: "cash", label: "Cash", icon: "💵" },
                      { v: "card", label: "Card", icon: "💳" },
                    ].map((pm) => (
                      <button
                        key={pm.v}
                        onClick={() => setPaymentMethod(pm.v)}
                        className={`py-2.5 text-sm font-semibold rounded-xl border-2 transition ${
                          paymentMethod === pm.v
                            ? "border-blue-600 bg-blue-50 text-blue-700"
                            : "border-slate-200 text-slate-600 hover:border-slate-300"
                        }`}
                      >
                        {pm.icon} {pm.label}
                      </button>
                    ))}
                  </div>
                </div>

                {apiError && (
                  <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2.5">
                    ⚠ {apiError}
                  </p>
                )}

                {/* Confirm button */}
                <button
                  onClick={handleBook}
                  disabled={bookingLoading || !chosenVehicle}
                  className="w-full py-3.5 rounded-xl text-sm font-bold
                    bg-gradient-to-r from-green-600 to-emerald-600 text-white
                    shadow-lg shadow-green-500/25
                    hover:from-green-700 hover:to-emerald-700
                    disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  {bookingLoading
                    ? "Booking…"
                    : `Confirm ${chosenVehicle?.name || ""} · $${chosenVehicle?.fare?.toFixed(2) || "—"}`}
                </button>

                {/* Fare breakdown */}
                {pricingRate && chosenVehicle && distanceKm != null && (
                  <p className="text-[11px] text-slate-400 text-center leading-normal">
                    ${pricingRate.baseFare} base + {distanceKm} km × ${pricingRate.pricePerKm}/km
                    {pricingRate.surge > 1 ? ` × ${pricingRate.surge}× surge` : ""}
                    {" "}× {chosenVehicle.multiplier}× rate
                  </p>
                )}
              </>
            )}
          </div>
        </div>

        {/* ══ Map ══════════════════════════════════════════════════════════ */}
        <div className="flex-1 relative">
          <MapContainer
            center={DEFAULT_CENTER}
            zoom={DEFAULT_ZOOM}
            style={{ height: "100%", width: "100%" }}
            zoomControl={false}
          >
            {/* CartoDB Voyager — modern, clear tiles */}
            <TileLayer
              url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
              attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> © <a href="https://carto.com/">CARTO</a>'
              maxZoom={19}
            />

            <FitMap pickupCoords={pickupCoords} dropCoords={dropCoords} />

            {pickupCoords && <Marker position={pickupCoords} icon={PICKUP_ICON} />}
            {dropCoords   && <Marker position={dropCoords}   icon={DROP_ICON}   />}

            {routeCoords.length > 1 && (
              <Polyline
                positions={routeCoords}
                pathOptions={{
                  color: "#2563EB",
                  weight: 6,
                  opacity: 0.9,
                  lineJoin: "round",
                  lineCap: "round",
                }}
              />
            )}
          </MapContainer>

          {/* Distance badge overlay */}
          {distanceKm != null && (
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-[400] pointer-events-none
              bg-white/95 backdrop-blur-sm border border-slate-200 shadow-xl rounded-2xl
              px-5 py-3 flex items-center gap-4 text-sm font-semibold text-slate-700">
              <span>📏 {distanceKm} km</span>
              <span className="w-px h-4 bg-slate-300" />
              <span>⏱ ~{durationMin} min</span>
              {pricingRate && (
                <>
                  <span className="w-px h-4 bg-slate-300" />
                  <span className="text-blue-600 font-bold">
                    from ${calcFare(carVehicle, distanceKm)?.toFixed(2)}
                  </span>
                </>
              )}
            </div>
          )}

          {/* Route calculating overlay */}
          {routeLoading && (
            <div className="absolute inset-0 bg-white/30 backdrop-blur-[2px] flex items-center justify-center z-[500]">
              <div className="bg-white rounded-2xl shadow-2xl px-8 py-5 flex items-center gap-3 text-sm font-semibold text-slate-700 border border-slate-100">
                <svg className="w-5 h-5 text-blue-600 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4l3-3-3-3v4A8 8 0 014 12z" />
                </svg>
                Calculating route…
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
