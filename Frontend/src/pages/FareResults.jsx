import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import FareEstimate from "../booking/fareEstimate";
import RideCard from "../booking/RideCard";
import { useBooking } from "../context/BookingContext";

const FareResults = () => {
  const navigate = useNavigate();
  const { bookingData, fare, updateBookingData } = useBooking();
  const [selectedRide, setSelectedRide] = useState(bookingData.rideType);
  const [loading, setLoading] = useState(false);

  if (!bookingData.pickupLocation || !bookingData.dropoffLocation) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            No booking data found
          </h2>
          <p className="text-gray-600 mb-6">
            Please go back and complete the booking form
          </p>
          <button
            onClick={() => navigate("/book-ride")}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Back to Booking
          </button>
        </div>
      </div>
    );
  }

  const rideOptions = [
    {
      type: "economy",
      name: "Economy",
      description: "Budget friendly",
      icon: "🚗",
      capacity: 4,
      features: ["Basic", "WiFi", "AUX Cable"],
      fare: fare.totalFare,
      distance: fare.distance,
      duration: fare.duration,
      surge: fare.surgeMultiplier,
    },
    {
      type: "premium",
      name: "Premium",
      description: "Extra comfort",
      icon: "🚙",
      capacity: 4,
      features: ["Premium Seats", "WiFi", "Phone Charger", "Water"],
      fare: Math.round(fare.totalFare * 1.5),
      distance: fare.distance,
      duration: Math.round(fare.duration * 0.9),
      surge: fare.surgeMultiplier,
    },
    {
      type: "xl",
      name: "XL",
      description: "More space",
      icon: "🚐",
      capacity: 6,
      features: ["Extra Space", "WiFi", "Phone Charger", "Water"],
      fare: Math.round(fare.totalFare * 2),
      distance: fare.distance,
      duration: Math.round(fare.duration * 0.85),
      surge: fare.surgeMultiplier,
    },
  ];

  const handleSelectRide = (ride) => {
    setSelectedRide(ride.type);
    updateBookingData({ rideType: ride.type });
  };

  const handleConfirm = () => {
    if (!selectedRide) {
      alert("Please select a ride type");
      return;
    }
    navigate("/booking-confirm");
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate("/book-ride")}
            className="text-blue-600 hover:text-blue-700 font-medium mb-4 flex items-center gap-2"
          >
            ← Change Destination
          </button>
          <h1 className="text-4xl font-bold text-gray-900 mb-6">
            Available Rides
          </h1>

          {/* Trip Info */}
          <div className="flex flex-col md:flex-row items-start md:items-center gap-4 bg-white p-4 rounded-lg shadow">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xl">📍</span>
                <div>
                  <div className="text-xs text-gray-600">From</div>
                  <div className="font-medium text-gray-900">
                    {bookingData.pickupLocation}
                  </div>
                </div>
              </div>
            </div>
            <span className="text-2xl">→</span>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="text-xl">🎯</span>
                <div>
                  <div className="text-xs text-gray-600">To</div>
                  <div className="font-medium text-gray-900">
                    {bookingData.dropoffLocation}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Rides List */}
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Select Your Ride
            </h2>
            <div className="space-y-4">
              {rideOptions.map((ride) => (
                <RideCard
                  key={ride.type}
                  ride={ride}
                  selected={selectedRide === ride.type}
                  onSelect={handleSelectRide}
                  loading={loading}
                />
              ))}
            </div>

            {/* Booking Options */}
            <div className="mt-6 space-y-3">
              <label className="flex items-center gap-3 p-3 bg-white rounded-lg">
                <input type="checkbox" defaultChecked />
                <span className="text-gray-700">
                  I agree to terms & conditions
                </span>
              </label>
              <label className="flex items-center gap-3 p-3 bg-white rounded-lg">
                <input type="checkbox" defaultChecked />
                <span className="text-gray-700">
                  I agree to receive updates via SMS
                </span>
              </label>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 flex gap-4">
              <button
                onClick={() => navigate("/book-ride")}
                className="px-6 py-3 border border-gray-300 text-gray-900 rounded-lg hover:bg-gray-50 transition font-semibold"
              >
                Back
              </button>
              <button
                onClick={handleConfirm}
                disabled={!selectedRide || loading}
                className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold disabled:opacity-50"
              >
                Continue to Payment
              </button>
            </div>
          </div>

          {/* Fare Estimate Sidebar */}
          <div>
            <FareEstimate fare={fare} rideType={selectedRide} loading={false} />
          </div>
        </div>

        {/* Info Banner */}
        <div className="mt-12 grid md:grid-cols-3 gap-4">
          {[
            {
              icon: "💡",
              text: "Prices may vary depending on traffic and demand",
            },
            { icon: "🔒", text: "Your payment is secure and encrypted" },
            {
              icon: "⭐",
              text: "View driver rating and details before booking",
            },
          ].map((item, idx) => (
            <div
              key={idx}
              className="bg-white p-4 rounded-lg shadow flex items-start gap-3"
            >
              <span className="text-2xl flex-shrink-0">{item.icon}</span>
              <span className="text-gray-700 text-sm">{item.text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FareResults;
