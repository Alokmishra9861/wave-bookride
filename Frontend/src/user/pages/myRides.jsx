import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  getUserBookings,
  cancelBooking,
  rateBooking,
} from "../../services/userService";
import { Star, Trash2 } from "lucide-react";

const MyRides = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showRating, setShowRating] = useState(false);
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState("");

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const data = await getUserBookings();
      // backend returns { data: { bookings: [...] } } or { data: [...] }
      setBookings(data?.data?.bookings || data?.data || []);
    } catch (err) {
      setError("Failed to load bookings");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm("Are you sure you want to cancel this booking?"))
      return;

    try {
      await cancelBooking(bookingId);
      setBookings(bookings.filter((b) => b._id !== bookingId));
      alert("Booking cancelled successfully");
    } catch (err) {
      alert("Failed to cancel booking: " + err.message);
    }
  };

  const handleSubmitRating = async () => {
    if (!selectedBooking) return;

    try {
      await rateBooking(selectedBooking._id, { rating, review });
      setShowRating(false);
      setRating(5);
      setReview("");
      setSelectedBooking(null);
      alert("Rating submitted successfully!");
      fetchBookings();
    } catch (err) {
      alert("Failed to submit rating: " + err.message);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      case "in-progress":
        return "bg-blue-100 text-blue-800";
      case "requested":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-3xl font-bold text-gray-900 mb-6">My Rides</h2>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="text-gray-600 mt-4">Loading your rides...</p>
        </div>
      ) : bookings.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow">
          <p className="text-gray-600 text-lg">
            No rides yet. Book your first ride!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <div
              key={booking._id}
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">
                    {booking.pickupLocation?.address || booking.pickupLocation}{" "}
                    →{" "}
                    {booking.dropoffLocation?.address ||
                      booking.dropoffLocation}
                  </h3>
                  <p className="text-gray-600 text-sm mt-1">
                    Ride ID: {booking._id?.substring(0, 8) || "N/A"}
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(
                    booking.status,
                  )}`}
                >
                  {booking.status?.toUpperCase() || "UNKNOWN"}
                </span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 text-sm">
                <div>
                  <p className="text-gray-600">Date & Time</p>
                  <p className="font-semibold">
                    {new Date(booking.createdAt).toLocaleDateString()}{" "}
                    {new Date(booking.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600">Fare</p>
                  <p className="font-semibold text-ls">
                    ${booking.totalFare || "0"}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600">Passengers</p>
                  <p className="font-semibold">{booking.passengers || "1"}</p>
                </div>
                <div>
                  <p className="text-gray-600">Type</p>
                  <p className="font-semibold">
                    {booking.rideType || "Standard"}
                  </p>
                </div>
              </div>

              {booking.driver && (
                <div className="bg-gray-50 rounded p-3 mb-4 text-sm">
                  <p className="text-gray-600">Driver</p>
                  <p className="font-semibold">
                    {booking.driver.name || "Unknown"}
                  </p>
                  <p className="text-gray-600">
                    {booking.driver.vehicle || "Vehicle info not available"}
                  </p>
                </div>
              )}

              <div className="flex gap-2">
                {["requested", "in-progress"].includes(booking.status) && (
                  <button
                    onClick={() => handleCancelBooking(booking._id)}
                    className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                  >
                    <Trash2 size={16} />
                    Cancel
                  </button>
                )}
                {booking.status === "completed" && !booking.rating && (
                  <button
                    onClick={() => {
                      setSelectedBooking(booking);
                      setShowRating(true);
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                  >
                    <Star size={16} />
                    Rate Ride
                  </button>
                )}
                {booking.rating && (
                  <div className="flex items-center gap-2 px-4 py-2 bg-green-100 text-green-800 rounded-lg">
                    <Star size={16} />
                    Rated {booking.rating}/5
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Rating Modal */}
      {showRating && selectedBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              Rate Your Ride
            </h3>

            <div className="mb-6">
              <p className="text-gray-600 mb-3">
                {selectedBooking.pickupLocation} →{" "}
                {selectedBooking.dropoffLocation}
              </p>

              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Rating
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => setRating(star)}
                      className={`text-2xl transition ${
                        star <= rating ? "text-yellow-400" : "text-gray-300"
                      }`}
                    >
                      ⭐
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Comments (Optional)
                </label>
                <textarea
                  value={review}
                  onChange={(e) => setReview(e.target.value)}
                  placeholder="Write your review..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  rows="4"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setShowRating(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitRating}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                Submit Rating
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyRides;
