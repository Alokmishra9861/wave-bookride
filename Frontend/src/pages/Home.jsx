// src/pages/Home.jsx
import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  ChevronDown,
  X,
  Clock4,
  Car,
  MapPin,
  Layers,
  Clock,
  ArrowRight,
} from "lucide-react";
import { motion } from "framer-motion";
import logo from "../assets/logo.png";

const Home = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  // ── Navbar state ──────────────────────────────────────────────────────────
  const [mobileOpen, setMobileOpen] = useState(false);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const avatarRef = useRef(null);

  useEffect(() => {
    const close = (e) => {
      if (avatarRef.current && !avatarRef.current.contains(e.target))
        setAvatarOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  // ── Booking widget state ──────────────────────────────────────────────────
  const [openModal, setOpenModal] = useState(false);
  const [pickupType, setPickupType] = useState("Pickup Now");
  const [pickup, setPickup] = useState("");
  const [drop, setDrop] = useState("");

  const usAirports = [
    "ATL - Hartsfield Jackson Atlanta International Airport",
    "DFW - Dallas Fort Worth International Airport",
    "DEN - Denver International Airport",
    "ORD - Chicago O'Hare International Airport",
    "LAX - Los Angeles International Airport",
    "JFK - John F Kennedy International Airport",
    "SEA - Seattle Tacoma International Airport",
    "LAS - Harry Reid International Airport",
    "MCO - Orlando International Airport",
    "EWR - Newark Liberty International Airport",
    "CLT - Charlotte Douglas International Airport",
    "PHX - Phoenix Sky Harbor International Airport",
    "IAH - Houston George Bush Intercontinental Airport",
    "MIA - Miami International Airport",
    "BOS - Boston Logan International Airport",
    "MSP - Minneapolis Saint Paul International Airport",
    "DTW - Detroit Metropolitan Airport",
    "PHL - Philadelphia International Airport",
    "LGA - New York LaGuardia Airport",
    "SFO - San Francisco International Airport",
  ];

  const features = [
    {
      id: 1,
      icon: Car,
      button: "2020 or newer",
      text: "Spacious cars, and newer models",
    },
    {
      id: 2,
      icon: MapPin,
      button: "Dynamically created",
      text: "Pickups nearby, or at your door",
    },
    {
      id: 3,
      icon: Layers,
      button: "5 ride types",
      text: "Ride options for every use case",
    },
    {
      id: 4,
      icon: Clock,
      button: "Morning, afternoon, evening",
      text: "All day departures, everyday",
    },
  ];

  const data = [
    {
      title: "Before your ride",
      heading: "Background checks",
      desc: "Every driver is background-checked and reviewed before they ever pick up a rider.",
    },
    {
      title: "During your ride",
      heading: "Real time monitoring",
      desc: "We've built advanced internal systems to monitor and track your ride at every step.",
    },
    {
      title: "After your ride",
      heading: "Community reviews",
      desc: "After each ride, we use community feedback and telematics to improve our supply and service.",
    },
  ];

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((w) => w[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "?";

  const handleSeePrices = () =>
    navigate("/booking", { state: { pickup, drop, pickupType } });

  const handleConfirmModal = () => {
    setOpenModal(false);
    if (pickupType === "Schedule Later")
      navigate("/prebook", { state: { pickup, drop } });
  };

  const handleLogout = () => {
    logout();
    setAvatarOpen(false);
    navigate("/");
  };

  return (
    <div className="w-full bg-gray-100">
      {/* ══════════════════════════════════════════════════════
          NAVBAR
      ══════════════════════════════════════════════════════ */}
      <nav className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 p-2">
          <div className="flex items-center justify-between h-16">
            {/* Brand */}
            <Link to="/">
              <img
                src={logo}
                alt="Wave"
                className="h-20 w-auto object-contain"
              />
            </Link>

            {/* Desktop links */}
            <div className="hidden md:flex items-center gap-1">
              <Link
                to="/booking"
                className="px-4 py-2 rounded-lg text-sm font-bold text-gray-600 hover:bg-gray-100 transition-colors"
              >
                Book
              </Link>
              <Link
                to="/prebook"
                className="px-4 py-2 rounded-lg text-sm font-bold text-gray-600 hover:bg-gray-100 transition-colors"
              >
                Prebook
              </Link>
              <Link
                to="/about"
                className="px-4 py-2 rounded-lg text-sm font-bold text-gray-600 hover:bg-gray-100 transition-colors"
              >
                About
              </Link>
            </div>

            {/* Right — auth aware */}
            <div className="hidden md:flex items-center gap-3">
              {isAuthenticated ? (
                <div className="relative" ref={avatarRef}>
                  <button
                    onClick={() => setAvatarOpen((o) => !o)}
                    className="flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-2 hover:bg-gray-50 transition-colors"
                  >
                    <div className="w-7 h-7 rounded-full bg-black flex items-center justify-center text-white text-xs font-bold">
                      {initials}
                    </div>
                    <span className="text-sm font-medium text-gray-700 max-w-[80px] truncate">
                      {user?.name?.split(" ")[0]}
                    </span>
                    <ChevronDown size={14} className="text-gray-400" />
                  </button>

                  {avatarOpen && (
                    <div className="absolute right-0 mt-2 w-52 bg-white border border-gray-200 rounded-2xl shadow-2xl z-50 overflow-hidden">
                      <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
                        <p className="font-bold text-gray-900 text-sm truncate">
                          {user?.name}
                        </p>
                        <p className="text-xs text-gray-400 truncate">
                          {user?.email}
                        </p>
                      </div>
                      <div className="p-1.5 space-y-0.5">
                        {[
                          { label: "View Profile", path: "/user/profile" },
                          { label: "My Rides", path: "/user/rides" },
                          { label: "Wallet", path: "/user/wallet" },
                          { label: "Activity", path: "/user/activity" },
                        ].map(({ label, path }) => (
                          <Link
                            key={label}
                            to={path}
                            onClick={() => setAvatarOpen(false)}
                            className="block px-3 py-2 rounded-xl text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            {label}
                          </Link>
                        ))}
                        <button
                          onClick={handleLogout}
                          className="w-full text-left px-3 py-2 rounded-xl text-sm text-red-600 hover:bg-red-50 font-semibold transition-colors"
                        >
                          Logout
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="text-sm font-semibold text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    Login
                  </Link>
                  <Link
                    to="/signup"
                    className="text-sm font-bold text-white bg-black px-5 py-2.5 rounded-xl hover:bg-gray-800 transition-colors"
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>

            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileOpen((o) => !o)}
              className="md:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
            >
              {mobileOpen ? (
                <X size={20} />
              ) : (
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile dropdown */}
        {mobileOpen && (
          <div className="md:hidden border-t border-gray-100 px-6 py-3 space-y-1 bg-white">
            {[
              { to: "/booking", label: "Book" },
              { to: "/prebook", label: "Prebook" },
              { to: "/about", label: "About" },
            ].map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors"
              >
                {label}
              </Link>
            ))}
            <div className="flex gap-2 pt-2 border-t border-gray-100">
              {isAuthenticated ? (
                <button
                  onClick={() => {
                    handleLogout();
                    setMobileOpen(false);
                  }}
                  className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm text-red-600 font-semibold"
                >
                  Logout
                </button>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 text-center py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-700"
                  >
                    Login
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 text-center py-2.5 bg-black rounded-xl text-sm font-bold text-white"
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* ══════════════════════════════════════════════════════
          YOUR ORIGINAL CONTENT — completely unchanged
      ══════════════════════════════════════════════════════ */}

      {/* ===== TOP SECTION ===== */}
      <div className="max-w-7xl mx-auto px-6 py-12 grid md:grid-cols-2 gap-10 items-center">
        {/* LEFT FORM */}
        <div className="bg-white p-16 rounded-2xl shadow-md">
          <p className="text-sm text-gray-500 mb-6">
            Bhubaneswar, IN
            <span className="text-blue-500 ml-2 cursor-pointer hover:underline">
              Change city
            </span>
          </p>

          <h1 className="text-4xl font-bold mb-8">Go anywhere with Wave</h1>

          {/* Pickup Type */}
          <button
            onClick={() => setOpenModal(true)}
            className="w-full flex items-center justify-between bg-pink-100 px-5 py-4 rounded-xl mb-4"
          >
            <div className="flex gap-2 items-center">
              <Clock4 size={18} />
              {pickupType}
            </div>
            <ChevronDown size={18} />
          </button>

          {/* Pickup */}
          <input
            value={pickup}
            onChange={(e) => setPickup(e.target.value)}
            placeholder="Enter Pickup Address"
            className="w-full border px-5 py-4 rounded-xl mb-4 bg-pink-50"
          />

          {/* Airport Dropdown */}
          <select
            value={drop}
            onChange={(e) => setDrop(e.target.value)}
            className="w-full border px-5 py-4 rounded-xl mb-6 bg-pink-50"
          >
            <option value="">Select Drop Airport</option>
            {usAirports.map((a, i) => (
              <option key={i}>{a}</option>
            ))}
          </select>

          <div className="flex items-center justify-between">
            {/* See Prices → /booking */}
            <button
              onClick={handleSeePrices}
              className="bg-black text-white px-8 py-3 rounded-xl font-semibold"
            >
              See Prices
            </button>

            {/* Auth-aware activity link */}
            {isAuthenticated ? (
              <Link
                to="/user/rides"
                className="text-sm text-blue-600 hover:underline font-medium"
              >
                View my rides →
              </Link>
            ) : (
              <Link
                to="/login"
                className="text-sm text-gray-500 hover:text-blue-600 transition-colors"
              >
                Login to see activity
              </Link>
            )}
          </div>
        </div>

        {/* RIGHT IMAGE */}
        <div className="h-[520px]">
          <img
            src="https://trafficsafety.nyc3.digitaloceanspaces.com/128/conversions/shutterstock_769475386-%281%29-article_image.jpg"
            className="w-full h-full object-cover rounded-2xl shadow-md"
            alt="Ride"
          />
        </div>
      </div>

      {/* ===== FEATURES BLACK SECTION ===== */}
      <div className="bg-black text-white">
        <div className="max-w-7xl mx-auto px-6 pt-24 pb-16 text-center">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold leading-tight"
          >
            WAVE is a long-distance rideshare that gets you between cities by
            car — without crammed seating, security lines, or distant pickups.
          </motion.h1>
        </div>

        <div className="max-w-7xl mx-auto px-6 pb-24 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={f.id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.15 }}
                className="bg-neutral-900 p-8 rounded-2xl border border-neutral-800"
              >
                <Icon size={36} className="mb-6" />
                <button className="mb-4 px-4 py-2 text-sm rounded-full bg-neutral-800">
                  {f.button}
                </button>
                <p className="text-neutral-300 text-lg">{f.text}</p>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* ===== MODAL ===== */}
      {openModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white w-[400px] rounded-2xl p-6 relative">
            <button
              onClick={() => setOpenModal(false)}
              className="absolute top-4 right-4"
            >
              <X />
            </button>

            <h2 className="text-xl font-semibold mb-6">Select Pickup Type</h2>

            <div className="space-y-3 mb-8">
              {["Pickup Now", "Schedule Later"].map((t) => (
                <button
                  key={t}
                  onClick={() => setPickupType(t)}
                  className={`w-full border py-3 rounded-lg ${
                    pickupType === t ? "bg-black text-white" : ""
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => setOpenModal(false)}
                className="flex-1 border py-3 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmModal}
                className="flex-1 bg-black text-white py-3 rounded-lg"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SAFETY SECTION */}
      <div className="w-full bg-white py-24">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-4xl md:text-5xl font-bold mb-8"
          >
            Safety built into every step
          </motion.h1>

          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="mb-12 px-8 py-3 rounded-full bg-black text-white text-lg font-semibold hover:opacity-90 transition"
          >
            Over 1M seats sold and counting
          </motion.button>

          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            className="w-full flex justify-center"
          >
            <img
              src="https://ubernewsroomapi.10upcdn.com/wp-content/uploads/2022/05/3.jpeg"
              alt="Safety Ride"
              className="rounded-2xl shadow-xl w-full max-w-4xl object-cover"
            />
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-3 gap-10 py-8">
          {data.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.2 }}
              className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-2xl transition"
            >
              <p className="text-sm text-gray-500 mb-3">{item.title}</p>
              <h3 className="text-2xl font-semibold mb-4">{item.heading}</h3>
              <p className="text-gray-600 leading-relaxed">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="w-full bg-gray-100 py-20">
        <div className="max-w-7xl mx-auto px-6">
          <h1 className="text-4xl md:text-5xl font-semibold mb-14">
            It's easier in the apps
          </h1>

          <div className="grid md:grid-cols-2 gap-10">
            {/* Rider App */}
            <div className="bg-white rounded-2xl p-8 flex items-center justify-between shadow-sm hover:shadow-lg transition">
              <div className="flex items-center gap-6">
                <img
                  src="https://img.freepik.com/premium-vector/vector-qr-code-example-smartphone-scan_535345-3786.jpg?semt=ais_hybrid&w=740&q=80"
                  alt="Rider QR"
                  className="w-32 h-32 object-contain"
                />
                <div>
                  <h3 className="text-2xl font-semibold mb-2">
                    Download the Wave app
                  </h3>
                  <p className="text-gray-600">Scan to download</p>
                </div>
              </div>
              <ArrowRight size={28} />
            </div>

            {/* Driver App */}
            <div className="bg-white rounded-2xl p-8 flex items-center justify-between shadow-sm hover:shadow-lg transition">
              <div className="flex items-center gap-6">
                <img
                  src="https://img.freepik.com/premium-vector/vector-qr-code-example-smartphone-scan_535345-3786.jpg?semt=ais_hybrid&w=740&q=80"
                  alt="Driver QR"
                  className="w-32 h-32 object-contain"
                />
                <div>
                  <h3 className="text-2xl font-semibold mb-2">
                    Download the Driver app
                  </h3>
                  <p className="text-gray-600">Scan to download</p>
                </div>
              </div>
              <ArrowRight size={28} />
            </div>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════
          FOOTER
      ══════════════════════════════════════════════════════ */}
      <footer className="bg-black text-gray-400">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-white/10">
            {/* Brand */}
            <div>
              <p className="text-xl font-extrabold text-white mb-3">
                Wave<span className="text-blue-400">Rides</span>
              </p>
              <p className="text-sm leading-relaxed">
                Safe, reliable rides. No surge pricing, no surprises.
              </p>
            </div>

            {/* Ride */}
            <div>
              <p className="text-xs font-bold text-white uppercase tracking-widest mb-4">
                Ride
              </p>
              <div className="space-y-2.5">
                <Link
                  to="/booking"
                  className="block text-sm hover:text-white transition-colors"
                >
                  Book a Ride
                </Link>
                <Link
                  to="/prebook"
                  className="block text-sm hover:text-white transition-colors"
                >
                  Schedule a Ride
                </Link>
                <Link
                  to="/about"
                  className="block text-sm hover:text-white transition-colors"
                >
                  How it Works
                </Link>
              </div>
            </div>

            {/* Account */}
            <div>
              <p className="text-xs font-bold text-white uppercase tracking-widest mb-4">
                Account
              </p>
              <div className="space-y-2.5">
                {isAuthenticated ? (
                  <>
                    <Link
                      to="/user/rides"
                      className="block text-sm hover:text-white transition-colors"
                    >
                      My Rides
                    </Link>
                    <Link
                      to="/user/wallet"
                      className="block text-sm hover:text-white transition-colors"
                    >
                      Wallet
                    </Link>
                    <Link
                      to="/user/profile"
                      className="block text-sm hover:text-white transition-colors"
                    >
                      Profile
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className="block text-sm hover:text-white transition-colors"
                    >
                      Login
                    </Link>
                    <Link
                      to="/signup"
                      className="block text-sm hover:text-white transition-colors"
                    >
                      Create Account
                    </Link>
                  </>
                )}
              </div>
            </div>

            {/* Company */}
            <div>
              <p className="text-xs font-bold text-white uppercase tracking-widest mb-4">
                Company
              </p>
              <div className="space-y-2.5">
                <a
                  href="#"
                  className="block text-sm hover:text-white transition-colors"
                >
                  About Us
                </a>
                <a
                  href="#"
                  className="block text-sm hover:text-white transition-colors"
                >
                  Safety
                </a>
                <a
                  href="#"
                  className="block text-sm hover:text-white transition-colors"
                >
                  Help Center
                </a>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-8">
            <p className="text-xs">
              © {new Date().getFullYear()} WaveRides. All rights reserved.
            </p>
            <div className="flex gap-6 text-xs">
              <a href="#" className="hover:text-white transition-colors">
                Privacy Policy
              </a>
              <a href="#" className="hover:text-white transition-colors">
                Terms of Service
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
