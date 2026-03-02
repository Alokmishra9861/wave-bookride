import Ride from "../../models/Ride.js";
import Booking from "../../models/Booking.js";

/**
 * @desc   Search available rides
 * @route  POST /api/rides/search
 * @access Private
 */
export const searchRides = async (req, res) => {
  try {
    const { pickup, drop, passengers } = req.body;

    const rides = await Ride.find({
      pickupLocation: { $regex: pickup, $options: "i" },
      dropoffLocation: { $regex: drop, $options: "i" },
      availableSeats: { $gte: passengers || 1 },
      status: "available",
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      data: rides,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * @desc   Get ride by ID
 * @route  GET /api/rides/:id
 * @access Private
 */
export const getRideById = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id);

    if (!ride) {
      return res.status(404).json({
        success: false,
        message: "Ride not found",
      });
    }

    res.json({
      success: true,
      data: ride,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * @desc   Estimate fare
 * @route  GET /api/rides/estimate/fare
 * @access Private
 */
export const estimateFare = async (req, res) => {
  try {
    const { distance, rideType } = req.query;

    let baseFare = 50;

    if (rideType === "premium") baseFare = 120;
    if (rideType === "sedan") baseFare = 80;
    if (rideType === "bike") baseFare = 30;

    const estimatedFare = baseFare + Number(distance || 1) * 10;

    res.json({
      success: true,
      data: { estimatedFare },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * @desc   Create booking
 * @route  POST /api/rides/book
 * @access Private
 */
export const createBooking = async (req, res) => {
  try {
    const { rideId, passengers } = req.body;

    const ride = await Ride.findById(rideId);

    if (!ride) {
      return res.status(404).json({
        success: false,
        message: "Ride not found",
      });
    }

    if (ride.availableSeats < passengers) {
      return res.status(400).json({
        success: false,
        message: "Not enough seats available",
      });
    }

    const booking = await Booking.create({
      ride: rideId,
      customer: req.user.id,
      passengers,
      status: "confirmed",
    });

    ride.availableSeats -= passengers;
    await ride.save();

    res.status(201).json({
      success: true,
      data: booking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * @desc   Get logged-in user's bookings
 * @route  GET /api/rides/my-bookings
 * @access Private
 */
export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      customer: req.user.id,
    })
      .populate("ride")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: bookings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
