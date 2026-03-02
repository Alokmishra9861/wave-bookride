import { createContext, useContext, useState } from "react";

export const BookingContext = createContext();

export const BookingProvider = ({ children }) => {
  const [bookingData, setBookingData] = useState({
    pickupLocation: null,
    dropoffLocation: null,
    rideType: "car",
    passengers: 1,
    pickupTime: null,
    scheduleTime: null,
    fare: 0,
    distance: 0,
    duration: 0,
    driver: null,
  });

  const [fareData, setFareData] = useState({
    baseFare: 0,
    distanceFare: 0,
    timeFare: 0,
    totalFare: 0,
    surgeMultiplier: 1,
  });

  const [rideResults, setRideResults] = useState([]);
  const [selectedRide, setSelectedRide] = useState(null);
  const [otpVerified, setOtpVerified] = useState(false);

  const [bookingHistory, setBookingHistory] = useState([]);

  const updateBookingData = (data) => {
    setBookingData((prev) => ({ ...prev, ...data }));
  };

  const resetBookingData = () => {
    setBookingData({
      pickupLocation: null,
      dropoffLocation: null,
      rideType: "car",
      passengers: 1,
      pickupTime: null,
      scheduleTime: null,
      fare: 0,
      distance: 0,
      duration: 0,
      driver: null,
    });

    setRideResults([]);
    setSelectedRide(null);
    setOtpVerified(false);
  };

  const updateFareData = (data) => {
    setFareData((prev) => ({ ...prev, ...data }));
  };

  const addToHistory = (booking) => {
    setBookingHistory((prev) => [booking, ...prev]);
  };

  const value = {
    bookingData,
    updateBookingData,
    resetBookingData,

    fareData,
    updateFareData,

    rideResults,
    setRideResults,

    selectedRide,
    setSelectedRide,

    otpVerified,
    setOtpVerified,

    bookingHistory,
    addToHistory,
  };

  return (
    <BookingContext.Provider value={value}>
      {children}
    </BookingContext.Provider>
  );
};

export const useBooking = () => {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error("useBooking must be used within BookingProvider");
  }
  return context;
};

export default BookingContext;