import Booking from "../../models/Booking.js";
import User from "../../models/User.js";
import Driver from "../../models/Drivers.js";
import { asyncHandler, ApiError } from "../../middleware/errorhandler.js";

export const bookingController = {
  /**
   * Create a new booking
   * POST /api/bookings
   */
  createBooking: asyncHandler(async (req, res) => {
    const {
      pickupLocation,
      dropoffLocation,
      rideType,
      passengers,
      totalFare,
      paymentMethod,
      scheduledTime,
    } = req.body;

    // Create booking
    const booking = new Booking({
      customer: req.userId,
      pickupLocation,
      dropoffLocation,
      rideType,
      passengers,
      totalFare,
      paymentMethod,
      scheduledTime: scheduledTime || null,
      status: "requested",
    });

    await booking.save();
    await booking.populate("customer driver");

    // Update user stats
    await User.findByIdAndUpdate(req.userId, {
      $inc: { totalRides: 1, totalSpent: totalFare },
    });

    res.status(201).json({
      success: true,
      message: "Booking created successfully",
      data: { booking },
    });
  }),

  /**
   * Get booking by ID
   * GET /api/bookings/:id
   */
  getBookingById: asyncHandler(async (req, res) => {
    const booking = await Booking.findById(req.params.id)
      .populate("customer", "name email phone")
      .populate("driver", "name email phone");

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    res.json({
      success: true,
      data: { booking },
    });
  }),

  /**
   * Get my bookings (Customer)
   * GET /api/bookings/my
   */
  getMyBookings: asyncHandler(async (req, res) => {
    const bookings = await Booking.find({ customer: req.userId })
      .populate("driver", "name phone")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      results: bookings.length,
      data: { bookings },
    });
  }),

  /**
   * Cancel booking
   * POST /api/bookings/:id/cancel
   */
  cancelBooking: asyncHandler(async (req, res) => {
    const { reason } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    if (!booking.canBeCancelled()) {
      return res.status(400).json({
        success: false,
        message: "Booking cannot be cancelled in current status",
      });
    }

    // Update booking
    booking.status = "cancelled";
    booking.cancellationReason = reason;
    booking.cancelledBy = "customer";
    await booking.save();

    // Refund if payment was completed
    if (booking.paymentStatus === "completed") {
      // TODO: Process refund
    }

    res.json({
      success: true,
      message: "Booking cancelled successfully",
      data: { booking },
    });
  }),

  /**
   * Rate a ride
   * POST /api/bookings/:id/rate
   */
  rateRide: asyncHandler(async (req, res) => {
    const { rating, review } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    if (booking.status !== "completed") {
      return res.status(400).json({
        success: false,
        message: "Can only rate completed rides",
      });
    }

    // Add rating
    booking.customerRating = {
      rating,
      review: review || "",
      timestamp: new Date(),
    };
    await booking.save();

    // Update driver rating
    if (booking.driver) {
      const allRatings = await Booking.find({
        driver: booking.driver,
        "driverRating.rating": { $exists: true },
      });
      const avgRating =
        allRatings.reduce((sum, b) => sum + (b.driverRating.rating || 0), 0) /
        allRatings.length;

      await Driver.findByIdAndUpdate(booking.driver, {
        averageRating: avgRating,
      });
    }

    res.json({
      success: true,
      message: "Ride rated successfully",
      data: { booking },
    });
  }),

  /**
   * Get booking status
   * GET /api/bookings/:id/status
   */
  getBookingStatus: asyncHandler(async (req, res) => {
    const booking = await Booking.findById(req.params.id).select(
      "status pickupLocation dropoffLocation driver",
    );

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    res.json({
      success: true,
      data: {
        status: booking.status,
        booking,
      },
    });
  }),

  /**
   * Update booking status (Admin/Driver)
   * PATCH /api/bookings/:id/status
   */
  updateBookingStatus: asyncHandler(async (req, res) => {
    const { status } = req.body;
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true },
    );

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    res.json({
      success: true,
      message: "Status updated successfully",
      data: { booking },
    });
  }),

  /**
   * Accept booking (Driver)
   * POST /api/bookings/:id/accept
   */
  acceptBooking: asyncHandler(async (req, res) => {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    // Assign driver
    booking.driver = req.userId;
    booking.status = "accepted";
    await booking.save();
    await booking.populate("driver");

    res.json({
      success: true,
      message: "Booking accepted",
      data: { booking },
    });
  }),

  /**
   * Mark arrival (Driver)
   * POST /api/bookings/:id/arrive
   */
  markArrival: asyncHandler(async (req, res) => {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    booking.status = "arrived";
    await booking.save();

    res.json({
      success: true,
      message: "Driver arrived",
      data: { booking },
    });
  }),

  /**
   * Start ride (Driver)
   * POST /api/bookings/:id/start
   */
  startRide: asyncHandler(async (req, res) => {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    booking.status = "ongoing";
    booking.pickupTime = new Date();
    await booking.save();

    res.json({
      success: true,
      message: "Ride started",
      data: { booking },
    });
  }),

  /**
   * Complete ride (Driver)
   * POST /api/bookings/:id/complete
   */
  completeRide: asyncHandler(async (req, res) => {
    const { distance, duration } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    booking.status = "completed";
    booking.dropoffTime = new Date();
    booking.distance = distance || 0;
    booking.duration = duration || 0;
    await booking.save();

    res.json({
      success: true,
      message: "Ride completed",
      data: { booking },
    });
  }),
};

export default bookingController;
