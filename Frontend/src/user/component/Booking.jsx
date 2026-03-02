import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useBooking } from "../Hooks/useBooking";
import api from "../../services/api";

// USA Popular Locations
const usaLocations = {
  "New York": ["Manhattan", "Brooklyn", "Queens", "Bronx", "Staten Island"],
  "Los Angeles": [
    "Downtown LA",
    "Beverly Hills",
    "West Hollywood",
    "Santa Monica",
  ],
  Chicago: ["Loop", "Lincoln Park", "River North", "Wicker Park"],
  Houston: ["Downtown", "Midtown", "Uptown", "Galleria"],
  Phoenix: ["Downtown", "Scottsdale", "Tempe", "Chandler"],
  Philadelphia: ["Center City", "University City", "Old City", "Rittenhouse"],
  "San Antonio": ["Downtown", "Alamo", "Riverwalk", "Northstar"],
  "San Diego": ["Downtown", "Little Italy", "Pacific Beach", "La Jolla"],
  Dallas: ["Downtown", "Uptown", "Oak Lawn", "Deep Ellum"],
  "San Jose": ["Downtown", "Willow Glen", "Campbell", "Sunnyvale"],
};

// Ride Types with pricing
const rideTypes = [
  {
    id: "car",
    name: "Car",
    emoji: "🚗",
    description: "Standard 4-seater",
    baseFare: 2.5,
    perMile: 1.25,
    perMin: 0.45,
    capacity: 4,
  },
  {
    id: "sedan",
    name: "Sedan",
    emoji: "🚙",
    description: "Comfortable sedan",
    baseFare: 4.0,
    perMile: 2.0,
    perMin: 0.65,
    capacity: 4,
  },
  {
    id: "bike",
    name: "Bike",
    emoji: "🏍️",
    description: "Fast & affordable",
    baseFare: 1.5,
    perMile: 0.75,
    perMin: 0.25,
    capacity: 1,
  },
];

// Demo drivers
const demoDrivers = [
  {
    id: "driver_1",
    name: "John Smith",
    rating: 4.9,
    trips: 1250,
    vehicle: "Toyota Camry",
    plate: "NY-AB1234",
    photo: "👨‍💼",
  },
  {
    id: "driver_2",
    name: "Maria Garcia",
    rating: 4.8,
    trips: 980,
    vehicle: "Honda Civic",
    plate: "NY-CD5678",
    photo: "👩‍💼",
  },
  {
    id: "driver_3",
    name: "Alex Johnson",
    rating: 4.7,
    trips: 750,
    vehicle: "Harley Davidson",
    plate: "NY-EF9012",
    photo: "👨‍🦱",
  },
];

export default function BookRide() {
  const navigate = useNavigate();
  const {
    updateBookingData,
    setFareData,
    setLoading: setGlobalLoading,
  } = useBooking();

  // Form State
  const [pickup, setPickup] = useState("");
  const [drop, setDrop] = useState("");
  const [selectedRideType, setSelectedRideType] = useState("car");
  const [passengers, setPassengers] = useState(1);
  const [pickupTime, setPickupTime] = useState("now");
  const [scheduleTime, setScheduleTime] = useState("");
  const [selectedCity, setSelectedCity] = useState("New York");

  // UI State
  const [showRides, setShowRides] = useState(false);
  const [loading, setLoadingState] = useState(false);
  const [errors, setErrors] = useState({});
  const [pickupSuggestions, setPickupSuggestions] = useState([]);
  const [dropSuggestions, setDropSuggestions] = useState([]);
  const [showPickupSuggestions, setShowPickupSuggestions] = useState(false);
  const [showDropSuggestions, setShowDropSuggestions] = useState(false);
  const [rideResults, setRideResults] = useState([]);
  const [distance, setDistance] = useState(0);
  const [duration, setDuration] = useState(0);

  // Handle pickup change with suggestions
  const handlePickupChange = (e) => {
    const value = e.target.value;
    setPickup(value);
    setShowPickupSuggestions(true);

    if (value.length > 0) {
      const suggestions = usaLocations[selectedCity] || [];
      setPickupSuggestions(
        suggestions.filter((loc) =>
          loc.toLowerCase().includes(value.toLowerCase()),
        ),
      );
    }
  };

  // Handle drop change with suggestions
  const handleDropChange = (e) => {
    const value = e.target.value;
    setDrop(value);
    setShowDropSuggestions(true);

    if (value.length > 0) {
      const suggestions = usaLocations[selectedCity] || [];
      setDropSuggestions(
        suggestions.filter((loc) =>
          loc.toLowerCase().includes(value.toLowerCase()),
        ),
      );
    }
  };

  // Select pickup location
  const selectPickupLocation = (location) => {
    setPickup(location);
    setShowPickupSuggestions(false);
  };

  // Select drop location
  const selectDropLocation = (location) => {
    setDrop(location);
    setShowDropSuggestions(false);
  };

  // Swap locations
  const handleSwap = () => {
    const temp = pickup;
    setPickup(drop);
    setDrop(temp);
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};

    if (!pickup.trim()) newErrors.pickup = "Pickup location required";
    if (!drop.trim()) newErrors.drop = "Dropoff location required";
    if (pickup === drop)
      newErrors.drop = "Pickup and dropoff must be different";
    if (pickupTime === "schedule" && !scheduleTime)
      newErrors.scheduleTime = "Please select a time";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Calculate distance (mock)
  const calculateDistance = () => {
    return Math.floor(Math.random() * 20) + 5;
  };

  // Calculate duration based on distance
  const calculateDuration = (dist) => {
    return Math.ceil((dist / 30) * 60) + Math.floor(Math.random() * 15);
  };

  // Calculate fare for a ride type
  const calculateFare = (rideType, dist, dur) => {
    const ride = rideTypes.find((r) => r.id === rideType);
    if (!ride) return 0;

    const baseFare = ride.baseFare;
    const distanceFare = dist * ride.perMile;
    const timeFare = (dur / 60) * ride.perMin;
    const total = baseFare + distanceFare + timeFare;

    return Math.round(total * 100) / 100;
  };

  // Generate ride results
  const generateRideResults = () => {
    const dist = calculateDistance();
    const dur = calculateDuration(dist);

    setDistance(dist);
    setDuration(dur);

    const rides = [];

    rideTypes.forEach((rideType, idx) => {
      if (rideType.capacity >= passengers) {
        const fare = calculateFare(rideType.id, dist, dur);
        const driver = demoDrivers[idx];
        const eta = Math.floor(Math.random() * 5) + 2;

        rides.push({
          id: `ride_${rideType.id}`,
          type: rideType,
          fare: fare,
          distance: dist,
          duration: dur,
          eta: eta,
          driver: driver,
          passengers: passengers,
          available: true,
        });
      }
    });

    setRideResults(rides);
    setShowRides(true);

    // Update global state
    setFareData({
      baseFare: rides[0]?.type.baseFare || 0,
      distanceFare: rides[0]?.fare || 0,
      timeFare: 0,
      totalFare: rides[0]?.fare || 0,
      distance: dist,
      duration: dur,
      surgeMultiplier: 1,
    });
  };

  // Handle search
  const handleSearch = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoadingState(true);
    setGlobalLoading(true);

    try {
      // Try to fetch from backend
      const response = await api.post(
        "/rides/search",
        {
          pickup,
          drop,
          rideType: selectedRideType,
          passengers,
          pickupTime,
          scheduleTime: pickupTime === "schedule" ? scheduleTime : null,
          city: selectedCity,
        },
      );

      if (response.data.rides && response.data.rides.length > 0) {
        setRideResults(response.data.rides);
        setShowRides(true);
      }
    } catch (error) {
      console.log("Using mock data - backend not available");
      // Use mock data if backend fails
      generateRideResults();
    } finally {
      setLoadingState(false);
      setGlobalLoading(false);
    }
  };

  // Book a ride
  const handleBookRide = (ride) => {
    updateBookingData({
      pickupLocation: pickup,
      dropoffLocation: drop,
      rideType: ride.type.id,
      passengers: passengers,
      pickupTime: pickupTime,
      scheduleTime: pickupTime === "schedule" ? scheduleTime : null,
      fare: ride.fare,
      distance: ride.distance,
      duration: ride.duration,
      driver: ride.driver,
    });

    navigate("/user/activity");
  };

  // Get minimum datetime
  const getMinDateTime = () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() + 15);
    return now.toISOString().slice(0, 16);
  };

  // Google Maps embed
  const mapSrc =
    pickup || drop
      ? `https://www.google.com/maps?q=${encodeURIComponent(
          `${pickup || "location"}, ${selectedCity}`,
        )}&output=embed`
      : "https://www.google.com/maps?q=USA&output=embed";

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-blue-50 to-indigo-100 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {!showRides ? (
          // Booking Form Section
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Panel - Booking Form */}
            <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 h-fit">
              {/* Header */}
              <div className="mb-8">
                <p className="text-sm font-bold text-red-600 uppercase tracking-wider mb-2">
                  📍 LOCATION
                </p>
                <h2 className="text-3xl font-bold text-gray-900">
                  Book Your Ride
                </h2>
              </div>

              {/* City Selector */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Select City
                </label>
                <select
                  value={selectedCity}
                  onChange={(e) => {
                    setSelectedCity(e.target.value);
                    setPickup("");
                    setDrop("");
                  }}
                  className="w-full border-2 border-gray-300 rounded-lg py-3 px-4 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-medium"
                >
                  {Object.keys(usaLocations).map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>

              {/* Pickup Location */}
              <div className="mb-4 relative">
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Pickup Location *
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-3.5 text-lg">📍</span>
                  <input
                    value={pickup}
                    onChange={handlePickupChange}
                    onFocus={() => setShowPickupSuggestions(true)}
                    placeholder="Enter pickup address"
                    className={`w-full border-2 rounded-lg py-3 pl-12 pr-4 bg-gray-50 focus:outline-none focus:ring-2 transition font-medium ${
                      errors.pickup
                        ? "border-red-500 focus:ring-red-500"
                        : "border-gray-300 focus:ring-blue-500 focus:border-transparent"
                    }`}
                  />
                </div>

                {/* Pickup Suggestions */}
                {showPickupSuggestions && pickupSuggestions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white border-2 border-gray-300 rounded-lg shadow-xl z-20 max-h-40 overflow-y-auto">
                    {pickupSuggestions.map((loc, idx) => (
                      <button
                        key={idx}
                        onClick={() => selectPickupLocation(loc)}
                        className="w-full text-left px-4 py-3 hover:bg-blue-50 border-b last:border-b-0 transition font-medium text-gray-900 flex items-center gap-2"
                      >
                        <span>📍</span> {loc}
                      </button>
                    ))}
                  </div>
                )}

                {errors.pickup && (
                  <p className="text-red-500 text-sm mt-1 font-medium">
                    {errors.pickup}
                  </p>
                )}
              </div>

              {/* Swap Button */}
              <div className="flex justify-center mb-4">
                <button
                  onClick={handleSwap}
                  className="bg-white border-2 border-blue-600 rounded-full p-3 hover:bg-blue-50 transition font-bold text-blue-600 text-lg"
                  title="Swap locations"
                >
                  ⇅
                </button>
              </div>

              {/* Drop Location */}
              <div className="mb-6 relative">
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Dropoff Location *
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-3.5 text-lg">🎯</span>
                  <input
                    value={drop}
                    onChange={handleDropChange}
                    onFocus={() => setShowDropSuggestions(true)}
                    placeholder="Enter dropoff address"
                    className={`w-full border-2 rounded-lg py-3 pl-12 pr-4 bg-gray-50 focus:outline-none focus:ring-2 transition font-medium ${
                      errors.drop
                        ? "border-red-500 focus:ring-red-500"
                        : "border-gray-300 focus:ring-blue-500 focus:border-transparent"
                    }`}
                  />
                </div>

                {/* Drop Suggestions */}
                {showDropSuggestions && dropSuggestions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white border-2 border-gray-300 rounded-lg shadow-xl z-20 max-h-40 overflow-y-auto">
                    {dropSuggestions.map((loc, idx) => (
                      <button
                        key={idx}
                        onClick={() => selectDropLocation(loc)}
                        className="w-full text-left px-4 py-3 hover:bg-blue-50 border-b last:border-b-0 transition font-medium text-gray-900 flex items-center gap-2"
                      >
                        <span>🎯</span> {loc}
                      </button>
                    ))}
                  </div>
                )}

                {errors.drop && (
                  <p className="text-red-500 text-sm mt-1 font-medium">
                    {errors.drop}
                  </p>
                )}
              </div>

              {/* Ride Type Selection */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-900 mb-3">
                  Ride Type *
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {rideTypes.map((type) => (
                    <button
                      key={type.id}
                      onClick={() => setSelectedRideType(type.id)}
                      disabled={type.capacity < passengers}
                      className={`p-3 rounded-lg border-2 transition text-center font-semibold ${
                        selectedRideType === type.id
                          ? "border-blue-600 bg-blue-50"
                          : "border-gray-300 hover:border-gray-400"
                      } ${
                        type.capacity < passengers
                          ? "opacity-50 cursor-not-allowed"
                          : ""
                      }`}
                    >
                      <span className="text-3xl">{type.emoji}</span>
                      <p className="text-xs font-bold mt-1">{type.name}</p>
                      <p className="text-xs text-gray-600">
                        {type.description}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Pickup Time */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-900 mb-3">
                  When
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { value: "now", label: "Now", emoji: "⚡" },
                    { value: "schedule", label: "Schedule", emoji: "🕐" },
                  ].map((time) => (
                    <button
                      key={time.value}
                      onClick={() => setPickupTime(time.value)}
                      className={`p-3 rounded-lg border-2 transition text-sm font-bold ${
                        pickupTime === time.value
                          ? "border-blue-600 bg-blue-50 text-blue-600"
                          : "border-gray-300 hover:border-gray-400 text-gray-700"
                      }`}
                    >
                      {time.emoji} {time.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Schedule Time (if scheduled) */}
              {pickupTime === "schedule" && (
                <div className="mb-6">
                  <label className="block text-sm font-semibold text-gray-900 mb-2">
                    Schedule Time *
                  </label>
                  <input
                    type="datetime-local"
                    value={scheduleTime}
                    onChange={(e) => setScheduleTime(e.target.value)}
                    min={getMinDateTime()}
                    className="w-full border-2 border-gray-300 rounded-lg py-3 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-medium"
                  />
                  {errors.scheduleTime && (
                    <p className="text-red-500 text-sm mt-1 font-medium">
                      {errors.scheduleTime}
                    </p>
                  )}
                </div>
              )}

              {/* Passengers */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Passengers
                </label>
                <select
                  value={passengers}
                  onChange={(e) => setPassengers(parseInt(e.target.value))}
                  className="w-full border-2 border-gray-300 rounded-lg py-3 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-medium bg-gray-50"
                >
                  {[1, 2, 3, 4, 5, 6].map((num) => (
                    <option key={num} value={num}>
                      {num} Passenger{num > 1 ? "s" : ""}
                    </option>
                  ))}
                </select>
              </div>

              {/* Search Button */}
              <button
                onClick={handleSearch}
                disabled={!pickup.trim() || !drop.trim() || loading}
                className="w-full py-4 px-4 rounded-lg text-lg font-bold bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
              >
                {loading ? "🔄 Searching Rides..." : "🔍 Search Rides"}
              </button>
            </div>

            {/* Right Panel - Map */}
            <div className="hidden lg:block bg-white rounded-2xl shadow-xl overflow-hidden h-[600px] sticky top-6">
              <iframe
                title="Location Map"
                src={mapSrc}
                className="w-full h-full border-0"
                loading="lazy"
              />
            </div>
          </div>
        ) : (
          // Rides Results Section
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Results List */}
            <div className="lg:col-span-2 bg-white rounded-2xl shadow-xl p-6 md:p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  Available Rides
                </h2>
                <button
                  onClick={() => setShowRides(false)}
                  className="text-blue-600 hover:text-blue-700 font-bold text-lg"
                >
                  ✏️ Edit
                </button>
              </div>

              {/* Route Info */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-lg border-2 border-blue-200 mb-6">
                <p className="text-sm text-gray-600 mb-1">
                  <span className="font-bold">📍 From:</span> {pickup}
                </p>
                <p className="text-sm text-gray-600 mb-3">
                  <span className="font-bold">🎯 To:</span> {drop}
                </p>
                <div className="flex gap-4 text-sm">
                  <span className="font-bold text-gray-900">
                    📏 {distance} miles
                  </span>
                  <span className="font-bold text-gray-900">
                    ⏱️ {duration} mins
                  </span>
                </div>
              </div>

              {/* Rides List */}
              <div className="space-y-4">
                {rideResults.map((ride) => (
                  <div
                    key={ride.id}
                    onClick={() => handleBookRide(ride)}
                    className="border-2 border-gray-300 rounded-xl p-4 hover:shadow-xl hover:border-blue-500 transition cursor-pointer"
                  >
                    {/* Ride Type & Price */}
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <span className="text-4xl">{ride.type.emoji}</span>
                        <div>
                          <p className="font-bold text-lg text-gray-900">
                            {ride.type.name}
                          </p>
                          <p className="text-sm text-gray-600">
                            {ride.type.description}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-3xl font-bold text-green-600">
                          ${ride.fare.toFixed(2)}
                        </p>
                        <p className="text-sm text-gray-600">
                          ETA: {ride.eta} min
                        </p>
                      </div>
                    </div>

                    {/* Driver Info */}
                    <div className="bg-gray-50 p-3 rounded-lg mb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{ride.driver.photo}</span>
                          <div>
                            <p className="font-semibold text-gray-900">
                              {ride.driver.name}
                            </p>
                            <p className="text-xs text-gray-600">
                              {ride.driver.vehicle}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-gray-900">
                            ⭐ {ride.driver.rating}
                          </p>
                          <p className="text-xs text-gray-600">
                            {ride.driver.trips} trips
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Capacity */}
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">
                        👥 {ride.type.capacity} seat
                        {ride.type.capacity > 1 ? "s" : ""}
                      </span>
                      <span className="font-semibold text-green-600">
                        Book Now →
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Back Button */}
              <button
                onClick={() => setShowRides(false)}
                className="w-full mt-6 py-3 px-4 border-2 border-gray-300 rounded-lg font-bold text-gray-900 hover:bg-gray-50 transition"
              >
                ← Back to Edit
              </button>
            </div>

            {/* Right Panel - Map for Results */}
            <div className="hidden lg:block bg-white rounded-2xl shadow-xl overflow-hidden h-[600px] sticky top-6">
              <iframe
                title="Location Map"
                src={mapSrc}
                className="w-full h-full border-0"
                loading="lazy"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
