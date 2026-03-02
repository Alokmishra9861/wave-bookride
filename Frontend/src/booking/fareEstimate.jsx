import React, { useState } from "react";
import { searchLocations } from "../services/api";
import { useBooking } from "../context/BookingContext";

const BookingForm = ({ onSubmit, loading = false }) => {
  const { bookingData, updateBookingData } = useBooking();
  const [pickupSuggestions, setPickupSuggestions] = useState([]);
  const [dropoffSuggestions, setDropoffSuggestions] = useState([]);
  const [showPickupSuggestions, setShowPickupSuggestions] = useState(false);
  const [showDropoffSuggestions, setShowDropoffSuggestions] = useState(false);
  const [errors, setErrors] = useState({});
  const [searching, setSearching] = useState(false);

  const rideTypeOptions = [
    {
      value: "economy",
      label: "Economy",
      description: "Affordable & convenient",
      icon: "🚗",
    },
    {
      value: "premium",
      label: "Premium",
      description: "Comfort & style",
      icon: "🚙",
    },
    { value: "xl", label: "XL", description: "Space for groups", icon: "🚐" },
  ];

  const pickupTimeOptions = [
    { value: "now", label: "Ride Now", icon: "⚡" },
    { value: "schedule", label: "Schedule Ride", icon: "🕐" },
  ];

  const handlePickupSearch = async (value) => {
    updateBookingData({ pickupLocation: value });
    if (value.length > 2) {
      setSearching(true);
      try {
        const results = await searchLocations(value);
        setPickupSuggestions(results);
        setShowPickupSuggestions(true);
      } catch (err) {
        console.error("Pickup search failed:", err);
      } finally {
        setSearching(false);
      }
    } else {
      setPickupSuggestions([]);
    }
  };

  const handleDropoffSearch = async (value) => {
    updateBookingData({ dropoffLocation: value });
    if (value.length > 2) {
      setSearching(true);
      try {
        const results = await searchLocations(value);
        setDropoffSuggestions(results);
        setShowDropoffSuggestions(true);
      } catch (err) {
        console.error("Dropoff search failed:", err);
      } finally {
        setSearching(false);
      }
    } else {
      setDropoffSuggestions([]);
    }
  };

  const handleSelectPickup = (suggestion) => {
    updateBookingData({
      pickupLocation: suggestion.address,
      pickupCoordinates: suggestion.coordinates,
    });
    setShowPickupSuggestions(false);
  };

  const handleSelectDropoff = (suggestion) => {
    updateBookingData({
      dropoffLocation: suggestion.address,
      dropoffCoordinates: suggestion.coordinates,
    });
    setShowDropoffSuggestions(false);
  };

  const validateForm = () => {
    const newErrors = {};
    if (!bookingData.pickupLocation)
      newErrors.pickupLocation = "Pickup location is required";
    if (!bookingData.dropoffLocation)
      newErrors.dropoffLocation = "Dropoff location is required";
    if (!bookingData.rideType) newErrors.rideType = "Please select a ride type";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(bookingData);
    }
  };

  const handleSwapLocations = () => {
    updateBookingData({
      pickupLocation: bookingData.dropoffLocation,
      pickupCoordinates: bookingData.dropoffCoordinates,
      dropoffLocation: bookingData.pickupLocation,
      dropoffCoordinates: bookingData.pickupCoordinates,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-lg p-6">
      {/* Trip Details Section */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Book Your Ride
        </h2>

        {/* Location Inputs */}
        <div className="space-y-3">
          {/* Pickup Location */}
          <div className="relative">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Pickup Location
            </label>
            <div className="relative">
              <span className="absolute left-3 top-3 text-xl">📍</span>
              <input
                type="text"
                placeholder="Enter pickup address"
                value={bookingData.pickupLocation}
                onChange={(e) => handlePickupSearch(e.target.value)}
                className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  errors.pickupLocation
                    ? "border-red-500 focus:ring-red-500"
                    : "border-gray-300 focus:ring-blue-500"
                }`}
              />
            </div>
            {showPickupSuggestions && pickupSuggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg z-10 max-h-48 overflow-y-auto">
                {pickupSuggestions.map((suggestion, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectPickup(suggestion)}
                    className="w-full text-left px-4 py-2 hover:bg-gray-100 border-b last:border-b-0 flex items-start gap-2"
                  >
                    <span className="text-lg mt-1">📍</span>
                    <div className="flex-1">
                      <div className="font-medium text-gray-900">
                        {suggestion.address}
                      </div>
                      {suggestion.city && (
                        <div className="text-sm text-gray-500">
                          {suggestion.city}
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
            {errors.pickupLocation && (
              <p className="text-red-500 text-sm mt-1">
                {errors.pickupLocation}
              </p>
            )}
          </div>

          {/* Swap Button */}
          <button
            type="button"
            onClick={handleSwapLocations}
            className="absolute left-1/2 transform -translate-x-1/2 bg-white border border-gray-300 rounded-full w-10 h-10 flex items-center justify-center hover:bg-gray-50 transition mt-2"
            title="Swap locations"
          >
            ⇅
          </button>

          {/* Dropoff Location */}
          <div className="relative mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Dropoff Location
            </label>
            <div className="relative">
              <span className="absolute left-3 top-3 text-xl">🎯</span>
              <input
                type="text"
                placeholder="Enter destination"
                value={bookingData.dropoffLocation}
                onChange={(e) => handleDropoffSearch(e.target.value)}
                className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  errors.dropoffLocation
                    ? "border-red-500 focus:ring-red-500"
                    : "border-gray-300 focus:ring-blue-500"
                }`}
              />
            </div>
            {showDropoffSuggestions && dropoffSuggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg z-10 max-h-48 overflow-y-auto">
                {dropoffSuggestions.map((suggestion, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectDropoff(suggestion)}
                    className="w-full text-left px-4 py-2 hover:bg-gray-100 border-b last:border-b-0 flex items-start gap-2"
                  >
                    <span className="text-lg mt-1">🎯</span>
                    <div className="flex-1">
                      <div className="font-medium text-gray-900">
                        {suggestion.address}
                      </div>
                      {suggestion.city && (
                        <div className="text-sm text-gray-500">
                          {suggestion.city}
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
            {errors.dropoffLocation && (
              <p className="text-red-500 text-sm mt-1">
                {errors.dropoffLocation}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Ride Details Section */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Ride Details
        </h3>

        {/* Ride Type Selection */}
        <div className="mb-4">
          <p className="block text-sm font-medium text-gray-700 mb-3">
            Select Ride Type
          </p>
          <div className="grid grid-cols-3 gap-3">
            {rideTypeOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => updateBookingData({ rideType: option.value })}
                className={`p-3 rounded-lg border-2 transition text-center ${
                  bookingData.rideType === option.value
                    ? "border-blue-600 bg-blue-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <div className="text-2xl mb-1">{option.icon}</div>
                <div className="font-semibold text-sm text-gray-900">
                  {option.label}
                </div>
                <div className="text-xs text-gray-600">
                  {option.description}
                </div>
              </button>
            ))}
          </div>
          {errors.rideType && (
            <p className="text-red-500 text-sm mt-2">{errors.rideType}</p>
          )}
        </div>

        {/* Pickup Time */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            When
          </label>
          <div className="grid grid-cols-2 gap-3">
            {pickupTimeOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => updateBookingData({ pickupTime: option.value })}
                className={`p-2 rounded-lg border-2 transition ${
                  bookingData.pickupTime === option.value
                    ? "border-blue-600 bg-blue-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <span className="text-lg">{option.icon}</span> {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Schedule Time */}
        {bookingData.pickupTime === "schedule" && (
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Schedule Time
            </label>
            <input
              type="datetime-local"
              value={bookingData.scheduleTime || ""}
              onChange={(e) =>
                updateBookingData({ scheduleTime: e.target.value })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        )}

        {/* Passengers */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Passengers
          </label>
          <input
            type="number"
            value={bookingData.passengers}
            onChange={(e) =>
              updateBookingData({ passengers: parseInt(e.target.value) || 1 })
            }
            min="1"
            max="6"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Special Requests */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Special Requests (Optional)
          </label>
          <input
            type="text"
            placeholder="Any special requirements?"
            value={bookingData.notes}
            onChange={(e) => updateBookingData({ notes: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading || searching}
        className={`w-full py-3 rounded-lg font-semibold text-white transition ${
          loading || searching
            ? "bg-gray-400 cursor-not-allowed"
            : "bg-blue-600 hover:bg-blue-700"
        }`}
      >
        {loading ? "Calculating Fare..." : "See Prices"}
      </button>
    </form>
  );
};

export default BookingForm;
