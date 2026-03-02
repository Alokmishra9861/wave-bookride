import React from "react";
import {
  formatCurrency,
  formatDuration,
  formatDistance,
} from "../utils/fareCalculator";

const RideCard = ({ ride, onSelect, selected = false, loading = false }) => {
  if (!ride) return null;

  const rideIcons = {
    economy: "🚗",
    premium: "🚙",
    xl: "🚐",
  };

  return (
    <div
      className={`border-2 rounded-lg p-4 transition cursor-pointer ${
        selected
          ? "border-blue-600 bg-blue-50"
          : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
      }`}
    >
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-start gap-3">
          <span className="text-3xl">{rideIcons[ride.type] || "🚗"}</span>
          <div>
            <h3 className="font-bold text-gray-900">{ride.name}</h3>
            <p className="text-sm text-gray-600">{ride.description}</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-gray-900">
            {formatCurrency(ride.fare)}
          </div>
          {ride.originalFare && ride.originalFare > ride.fare && (
            <div className="text-sm line-through text-gray-500">
              {formatCurrency(ride.originalFare)}
            </div>
          )}
        </div>
      </div>

      {/* Specs */}
      <div className="grid grid-cols-3 gap-3 mb-4 py-4 border-t border-b border-gray-200">
        <div className="text-center">
          <span className="text-xl">📏</span>
          <div className="text-xs text-gray-600 mt-1">Distance</div>
          <div className="font-semibold text-gray-900">
            {formatDistance(ride.distance)}
          </div>
        </div>
        <div className="text-center">
          <span className="text-xl">⏱️</span>
          <div className="text-xs text-gray-600 mt-1">Time</div>
          <div className="font-semibold text-gray-900">
            {formatDuration(ride.duration)}
          </div>
        </div>
        <div className="text-center">
          <span className="text-xl">👥</span>
          <div className="text-xs text-gray-600 mt-1">Capacity</div>
          <div className="font-semibold text-gray-900">
            {ride.capacity} seats
          </div>
        </div>
      </div>

      {/* Features */}
      {ride.features && ride.features.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-2">
          {ride.features.map((feature, idx) => (
            <span
              key={idx}
              className="px-3 py-1 bg-cyan-100 text-cyan-800 text-xs font-medium rounded-full"
            >
              {feature}
            </span>
          ))}
        </div>
      )}

      {/* Surge Notice */}
      {ride.surge && ride.surge > 1 && (
        <div className="mb-3 p-2 bg-yellow-50 border border-yellow-200 rounded-lg flex items-center gap-2">
          <span className="text-lg">⚡</span>
          <span className="text-sm text-yellow-800">
            High demand: {(ride.surge * 100).toFixed(0)}% surge
          </span>
        </div>
      )}

      {/* Price Guarantee */}
      {ride.guarantee && (
        <div className="mb-3 p-2 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2">
          <span className="text-lg">✓</span>
          <span className="text-sm text-green-800">
            Price guarantee - Pay at most {formatCurrency(ride.guarantee)}
          </span>
        </div>
      )}

      {/* Select Button */}
      <button
        onClick={() => onSelect(ride)}
        disabled={loading}
        className={`w-full py-2 rounded-lg font-semibold transition ${
          selected
            ? "bg-blue-600 text-white hover:bg-blue-700"
            : "bg-gray-100 text-gray-900 hover:bg-gray-200"
        } disabled:opacity-50 disabled:cursor-not-allowed`}
      >
        {selected ? "✓ Selected" : "Select"}
      </button>
    </div>
  );
};

export default RideCard;
