import api from "./api";

// Get user profile
export const getUserProfile = async () => {
  try {
    const response = await api.get("/customer/me");
    return response.data;
  } catch (error) {
    console.error("Error fetching user profile:", error);
    throw error;
  }
};

// Update user profile
export const updateUserProfile = async (userData) => {
  try {
    const response = await api.patch("/customer/me", userData);
    return response.data;
  } catch (error) {
    console.error("Error updating user profile:", error);
    throw error;
  }
};

// Upload user photo
export const uploadUserPhoto = async (file) => {
  try {
    const formData = new FormData();
    formData.append("photo", file);
    const response = await api.post("/customer/me/photo", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  } catch (error) {
    console.error("Error uploading photo:", error);
    throw error;
  }
};

// Delete user account
export const deleteUserAccount = async () => {
  try {
    const response = await api.delete("/customer/me");
    return response.data;
  } catch (error) {
    console.error("Error deleting account:", error);
    throw error;
  }
};

// Get user dashboard/stats
export const getUserDashboard = async () => {
  try {
    const response = await api.get("/customer/dashboard");
    return response.data;
  } catch (error) {
    console.error("Error fetching dashboard:", error);
    throw error;
  }
};

// Get user bookings
export const getUserBookings = async () => {
  try {
    const response = await api.get("/bookings/my");
    return response.data;
  } catch (error) {
    console.error("Error fetching bookings:", error);
    throw error;
  }
};

// Get single booking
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
    console.error("Error canceling booking:", error);
    throw error;
  }
};

// Rate/Review booking
export const rateBooking = async (bookingId, ratingData) => {
  try {
    const response = await api.post(`/bookings/${bookingId}/rate`, ratingData);
    return response.data;
  } catch (error) {
    console.error("Error rating booking:", error);
    throw error;
  }
};

// Search rides
export const searchRides = async (searchParams) => {
  try {
    const response = await api.post("/customer/rides/search", searchParams);
    return response.data;
  } catch (error) {
    console.error("Error searching rides:", error);
    throw error;
  }
};

// Book a ride
export const bookRide = async (bookingData) => {
  try {
    const response = await api.post("/customer/bookings", bookingData);
    return response.data;
  } catch (error) {
    console.error("Error booking ride:", error);
    throw error;
  }
};

// Get wallet/payment info
export const getWalletInfo = async () => {
  try {
    const response = await api.get("/customer/wallet");
    return response.data;
  } catch (error) {
    console.error("Error fetching wallet:", error);
    throw error;
  }
};

// Add funds to wallet
export const addFundsToWallet = async (amount) => {
  try {
    const response = await api.post("/customer/wallet/add", { amount });
    return response.data;
  } catch (error) {
    console.error("Error adding funds:", error);
    throw error;
  }
};

// Get notification settings
export const getNotificationSettings = async () => {
  try {
    const response = await api.get("/customer/notifications/settings");
    return response.data;
  } catch (error) {
    console.error("Error fetching notification settings:", error);
    throw error;
  }
};

// Update notification settings
export const updateNotificationSettings = async (settings) => {
  try {
    const response = await api.patch(
      "/customer/notifications/settings",
      settings,
    );
    return response.data;
  } catch (error) {
    console.error("Error updating notification settings:", error);
    throw error;
  }
};

// Get activity/history
export const getActivityHistory = async () => {
  try {
    const response = await api.get("/customer/activity");
    return response.data;
  } catch (error) {
    console.error("Error fetching activity:", error);
    throw error;
  }
};

// Get payment history
export const getPaymentHistory = async () => {
  try {
    const response = await api.get("/customer/payments");
    return response.data;
  } catch (error) {
    console.error("Error fetching payment history:", error);
    throw error;
  }
};
