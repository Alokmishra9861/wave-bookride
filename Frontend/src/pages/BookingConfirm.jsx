import api from "../services/api";
import { useLocation, useNavigate } from "react-router-dom";

const BookingConfirm = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const confirmBooking = async () => {
    const res = await api.post(
      "/bookings",
      {
        ...location.state.ride,
        ...location.state.rideData,
      },
    );

    navigate("/booking-success");
  };

  return (
    <div>
      <h2>Confirm Booking</h2>

      <button onClick={confirmBooking}>Confirm Ride</button>
    </div>
  );
};

export default BookingConfirm;
