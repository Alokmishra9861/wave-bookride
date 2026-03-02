import Driver from "../models/Driver.js";
import User from "../models/User.js";
import Booking from "../models/Booking.js";
import { asyncHandler } from "../middleware/errorHandler.js";

// ============================================
// DRIVER CONTROLLER
// ============================================

export const driverController = {
  /**
   * Register as driver
   * POST /api/drivers/register
   */
  registerAsDriver: asyncHandler(async (req, res) => {
    const { licenseNumber, licenseExpiry, vehicle } = req.body;

    // Check if already driver
    const existingDriver = await Driver.findOne({ user: req.userId });
    if (existingDriver) {
      return res.status(400).json({
        success: false,
        message: "Already registered as driver",
      });
    }

    // Create driver profile
    const driver = new Driver({
      user: req.userId,
      licenseNumber,
      licenseExpiry,
      vehicle,
      currentLocation: {
        type: "Point",
        coordinates: [0, 0],
      },
    });

    await driver.save();

    // Update user account type
    await User.findByIdAndUpdate(req.userId, { accountType: "driver" });

    res.status(201).json({
      success: true,
      message: "Registered as driver",
      data: driver,
    });
  }),

  /**
   * Get driver profile
   * GET /api/drivers/me
   */
  getDriverProfile: asyncHandler(async (req, res) => {
    const driver = await Driver.findOne({ user: req.userId }).populate("user");

    if (!driver) {
      return res.status(404).json({
        success: false,
        message: "Driver profile not found",
      });
    }

    res.json({
      success: true,
      data: driver,
    });
  }),

  /**
   * Update driver profile
   * PATCH /api/drivers/me
   */
  updateDriverProfile: asyncHandler(async (req, res) => {
    const driver = await Driver.findOneAndUpdate(
      { user: req.userId },
      req.body,
      { new: true },
    );

    res.json({
      success: true,
      message: "Profile updated",
      data: driver,
    });
  }),

  /**
   * Go online
   * POST /api/drivers/go-online
   */
  goOnline: asyncHandler(async (req, res) => {
    const { latitude, longitude } = req.body;

    const driver = await Driver.findOneAndUpdate(
      { user: req.userId },
      {
        onlineStatus: "online",
        currentLocation: {
          type: "Point",
          coordinates: [longitude, latitude],
        },
        lastSeenOnline: new Date(),
      },
      { new: true },
    );

    res.json({
      success: true,
      message: "You are now online",
      data: driver,
    });
  }),

  /**
   * Go offline
   * POST /api/drivers/go-offline
   */
  goOffline: asyncHandler(async (req, res) => {
    const driver = await Driver.findOneAndUpdate(
      { user: req.userId },
      { onlineStatus: "offline" },
      { new: true },
    );

    res.json({
      success: true,
      message: "You are now offline",
      data: driver,
    });
  }),

  /**
   * Update location
   * POST /api/drivers/update-location
   */
  updateLocation: asyncHandler(async (req, res) => {
    const { latitude, longitude } = req.body;

    const driver = await Driver.findOne({ user: req.userId });
    if (driver) {
      await driver.updateLocation(latitude, longitude);
    }

    res.json({
      success: true,
      message: "Location updated",
    });
  }),

  /**
   * Get active bookings
   * GET /api/drivers/active-bookings
   */
  getActiveBookings: asyncHandler(async (req, res) => {
    const bookings = await Booking.find({
      driver: req.userId,
      status: { $in: ["accepted", "arrived", "ongoing"] },
    }).populate("customer", "name phone");

    res.json({
      success: true,
      data: bookings,
    });
  }),

  /**
   * Get earnings
   * GET /api/drivers/earnings
   */
  getEarnings: asyncHandler(async (req, res) => {
    const { period = "week" } = req.query;

    const driver = await Driver.findOne({ user: req.userId });

    res.json({
      success: true,
      data: {
        period,
        totalEarnings: driver.totalEarnings,
        completedRides: driver.totalRides,
        averagePerRide: driver.totalEarnings / (driver.totalRides || 1),
      },
    });
  }),

  /**
   * Get statistics
   * GET /api/drivers/statistics
   */
  getStatistics: asyncHandler(async (req, res) => {
    const driver = await Driver.findOne({ user: req.userId });

    res.json({
      success: true,
      data: {
        totalRides: driver.totalRides,
        rating: driver.averageRating,
        acceptanceRate: driver.acceptanceRate,
        cancellationRate: driver.cancellationRate,
        completionRate: driver.completionRate,
        earnings: driver.totalEarnings,
      },
    });
  }),

  // Placeholder methods
  uploadDocuments: asyncHandler(async (req, res) => {
    res.json({ success: true, message: "Documents uploaded" });
  }),

  getDocumentStatus: asyncHandler(async (req, res) => {
    res.json({ success: true, data: { status: "pending" } });
  }),

  updateVehicleInfo: asyncHandler(async (req, res) => {
    res.json({ success: true, message: "Vehicle info updated" });
  }),

  updateBankDetails: asyncHandler(async (req, res) => {
    res.json({ success: true, message: "Bank details updated" });
  }),

  getAvailableRides: asyncHandler(async (req, res) => {
    res.json({ success: true, data: [] });
  }),

  getPublicProfile: asyncHandler(async (req, res) => {
    res.json({ success: true, data: {} });
  }),

  rateDriver: asyncHandler(async (req, res) => {
    res.json({ success: true, message: "Driver rated" });
  }),
};

// ============================================
// PAYMENT CONTROLLER
// ============================================

export const paymentController = {
  /**
   * Process payment
   * POST /api/payments/process
   */
  processPayment: asyncHandler(async (req, res) => {
    const { bookingId, amount, paymentMethod } = req.body;

    // TODO: Integrate with Stripe/PayPal

    res.json({
      success: true,
      message: "Payment processed",
      data: {
        transactionId: "txn_" + Date.now(),
        status: "completed",
        amount,
      },
    });
  }),

  /**
   * Verify payment
   * POST /api/payments/verify
   */
  verifyPayment: asyncHandler(async (req, res) => {
    res.json({
      success: true,
      message: "Payment verified",
    });
  }),

  /**
   * Refund payment
   * POST /api/payments/refund
   */
  refundPayment: asyncHandler(async (req, res) => {
    const { bookingId } = req.body;

    res.json({
      success: true,
      message: "Refund processed",
    });
  }),

  /**
   * Get transaction
   * GET /api/payments/transaction/:id
   */
  getTransaction: asyncHandler(async (req, res) => {
    res.json({
      success: true,
      data: {
        id: req.params.id,
        status: "completed",
        amount: 25.5,
      },
    });
  }),

  /**
   * Get payment history
   * GET /api/payments/history
   */
  getPaymentHistory: asyncHandler(async (req, res) => {
    res.json({
      success: true,
      data: [],
    });
  }),

  // Placeholder methods
  walletRecharge: asyncHandler(async (req, res) => {
    res.json({ success: true, message: "Wallet recharged" });
  }),

  splitPayment: asyncHandler(async (req, res) => {
    res.json({ success: true, message: "Payment split" });
  }),

  applyCoupon: asyncHandler(async (req, res) => {
    res.json({ success: true, message: "Coupon applied" });
  }),

  getInvoice: asyncHandler(async (req, res) => {
    res.json({ success: true, data: {} });
  }),

  downloadInvoice: asyncHandler(async (req, res) => {
    res.json({ success: true, message: "Invoice generated" });
  }),
};

export default { driverController, paymentController };
