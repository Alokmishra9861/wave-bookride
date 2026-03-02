// NOTE: `api` baseURL is already http://localhost:5000/api
// Paths must NOT include /api — that would make a double prefix like /api/api/…
import api from "./api";

// Search available rides
export const searchRides = async (searchData) => {
  try {
    const response = await api.post("/rides/search", searchData);
    return response.data;
  } catch (error) {
    console.error("Error searching rides:", error);
    throw error;
  }
};

// Get ride details
export const getRideDetails = async (rideId) => {
  try {
    const response = await api.get(`/rides/${rideId}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching ride details:", error);
    throw error;
  }
};

// Book a ride
export const bookRide = async (bookingData) => {
  try {
    const response = await api.post("/bookings", bookingData);
    return response.data;
  } catch (error) {
    console.error("Error booking ride:", error);
    throw error;
  }
};

// Get user bookings
export const getUserBookings = async () => {
  try {
    const response = await api.get("/customer/bookings");
    return response.data;
  } catch (error) {
    console.error("Error fetching bookings:", error);
    throw error;
  }
};

// Get booking by ID
export const getBookingById = async (bookingId) => {
  try {
    const response = await api.get(`/bookings/${bookingId}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching booking:", error);
    throw error;
  }
};

// Cancel booking
export const cancelBooking = async (bookingId) => {
  try {
    const response = await api.post(`/bookings/${bookingId}/cancel`);
    return response.data;
  } catch (error) {
    console.error("Error cancelling booking:", error);
    throw error;
  }
};

// Rate a ride
export const rateRide = async (bookingId, rating, review) => {
  try {
    const response = await api.post(`/bookings/${bookingId}/rate`, {
      rating,
      review,
    });
    return response.data;
  } catch (error) {
    console.error("Error rating ride:", error);
    throw error;
  }
};
