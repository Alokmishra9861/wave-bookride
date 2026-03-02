import React, { useState } from "react";
import axios from "axios";
import { useBooking } from "../context/BookingContext";

const BookRide = () => {
  const { updateBookingData, addToHistory } = useBooking();

  const [formData, setFormData] = useState({
    pickupAddress: "",
    pickupLat: "",
    pickupLng: "",
    dropAddress: "",
    dropLat: "",
    dropLng: "",
    rideType: "car",
    passengers: 1,
    paymentMethod: "cash",
  });

  const [loading, setLoading] = useState(false);
  const [bookingResult, setBookingResult] = useState(null);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleBooking = async () => {
    try {
      setLoading(true);
      setError("");

      const payload = {
        pickupLocation: {
          address: formData.pickupAddress,
          latitude: Number(formData.pickupLat),
          longitude: Number(formData.pickupLng),
        },
        dropoffLocation: {
          address: formData.dropAddress,
          latitude: Number(formData.dropLat),
          longitude: Number(formData.dropLng),
        },
        rideType: formData.rideType,
        passengers: Number(formData.passengers),
        distance: 10, // Replace with map distance later
        duration: 20, // Replace with map duration later
        paymentMethod: formData.paymentMethod,
      };

      const res = await axios.post(
        "http://localhost:5000/api/bookings",
        payload,
        { withCredentials: true },
      );

      const booking = res.data;

      setBookingResult(booking);
      updateBookingData(booking);
      addToHistory(booking);
    } catch (err) {
      setError(err.response?.data?.message || "Booking failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6 flex justify-center items-start">
      <div className="bg-white shadow-lg rounded-xl p-6 w-full max-w-2xl">
        <h2 className="text-2xl font-bold mb-6 text-center">Book Your Ride</h2>

        {/* Pickup */}
        <input
          type="text"
          name="pickupAddress"
          placeholder="Pickup Address"
          className="w-full p-3 border rounded-lg mb-3"
          onChange={handleChange}
        />

        <div className="flex gap-3 mb-3">
          <input
            type="number"
            name="pickupLat"
            placeholder="Pickup Latitude"
            className="w-1/2 p-3 border rounded-lg"
            onChange={handleChange}
          />
          <input
            type="number"
            name="pickupLng"
            placeholder="Pickup Longitude"
            className="w-1/2 p-3 border rounded-lg"
            onChange={handleChange}
          />
        </div>

        {/* Drop */}
        <input
          type="text"
          name="dropAddress"
          placeholder="Drop Address"
          className="w-full p-3 border rounded-lg mb-3"
          onChange={handleChange}
        />

        <div className="flex gap-3 mb-3">
          <input
            type="number"
            name="dropLat"
            placeholder="Drop Latitude"
            className="w-1/2 p-3 border rounded-lg"
            onChange={handleChange}
          />
          <input
            type="number"
            name="dropLng"
            placeholder="Drop Longitude"
            className="w-1/2 p-3 border rounded-lg"
            onChange={handleChange}
          />
        </div>

        {/* Ride Type */}
        <select
          name="rideType"
          className="w-full p-3 border rounded-lg mb-3"
          onChange={handleChange}
        >
          <option value="car">Car</option>
          <option value="sedan">Sedan</option>
          <option value="bike">Bike</option>
          <option value="premium">Premium</option>
        </select>

        {/* Passengers */}
        <input
          type="number"
          name="passengers"
          min="1"
          max="6"
          placeholder="Passengers"
          className="w-full p-3 border rounded-lg mb-3"
          onChange={handleChange}
        />

        {/* Payment */}
        <select
          name="paymentMethod"
          className="w-full p-3 border rounded-lg mb-4"
          onChange={handleChange}
        >
          <option value="cash">Cash</option>
          <option value="card">Card</option>
          <option value="wallet">Wallet</option>
        </select>

        <button
          onClick={handleBooking}
          disabled={loading}
          className="w-full bg-black text-white p-3 rounded-lg hover:bg-gray-800 transition"
        >
          {loading ? "Booking..." : "Confirm Booking"}
        </button>

        {error && <p className="text-red-500 mt-3 text-center">{error}</p>}

        {/* Booking Result */}
        {bookingResult && (
          <div className="mt-6 bg-gray-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold mb-2">Booking Confirmed 🎉</h3>
            <p>
              <strong>Total Fare:</strong> ₹{bookingResult.totalFare}
            </p>
            <p>
              <strong>Status:</strong> {bookingResult.status}
            </p>

            {bookingResult.driverDetails && (
              <>
                <p>
                  <strong>Driver:</strong> {bookingResult.driverDetails.name}
                </p>
                <p>
                  <strong>Vehicle:</strong>{" "}
                  {bookingResult.driverDetails.vehicle}
                </p>
                <p>
                  <strong>Plate:</strong>{" "}
                  {bookingResult.driverDetails.licensePlate}
                </p>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default BookRide;
