import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useBooking } from "../context/BookingContext";

export default function OTPVerify() {
  const [otp, setOtp] = useState("");
  const navigate = useNavigate();
  const { selectedRide, setOtpVerified, addToHistory } = useBooking();

  const handleVerify = () => {
    if (otp === "1234") {
      setOtpVerified(true);

      addToHistory({
        ...selectedRide,
        status: "Confirmed",
        date: new Date().toISOString(),
      });

      navigate("/booking-confirm");
    } else {
      alert("Invalid OTP");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-blue-50">
      <div className="bg-white p-8 rounded-xl shadow-xl w-96">
        <h2 className="text-2xl font-bold mb-4 text-center">
          Enter OTP to Confirm Ride
        </h2>

        <input
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          placeholder="Enter 4 digit OTP"
          className="w-full border-2 border-gray-300 rounded-lg p-3 mb-4"
        />

        <button
          onClick={handleVerify}
          className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold"
        >
          Verify & Confirm
        </button>
      </div>
    </div>
  );
}
