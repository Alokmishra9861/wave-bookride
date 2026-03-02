// controllers/admin/adminController.js
// Handles POST /api/admin/login
//
// Response shape that Login.jsx expects:
//   { success: true, data: { user, token } }
//
// Validates that the user's accountType === "admin" before issuing a token.
// Uses the same comparePassword method from your User model.

import jwt from "jsonwebtoken";
import User from "../../models/User.js";

const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret_key";
const JWT_EXPIRES = process.env.JWT_EXPIRES || "7d";

export const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    // ── Basic validation ────────────────────────────────────────────────────
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    // ── Find user — include password for comparison ─────────────────────────
    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // ── Must be an admin ────────────────────────────────────────────────────
    if (user.accountType !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Admin credentials required.",
      });
    }

    // ── Check active ────────────────────────────────────────────────────────
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account has been deactivated. Contact support.",
      });
    }

    // ── Compare password using your User model method ───────────────────────
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // ── Sign JWT — payload matches what auth.middleware.js decodes ──────────
    // Your middleware reads: decoded.userId || decoded.id
    const token = jwt.sign(
      {
        userId: user._id,
        id: user._id,
        accountType: user.accountType,
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES },
    );

    // ── Update lastLogin ────────────────────────────────────────────────────
    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    // ── Return public profile — no password field ───────────────────────────
    const publicUser = user.getPublicProfile();

    // Set JWT as an httpOnly cookie (hostname-scoped, works on any dev port)
    const cookieMaxAge = 7 * 24 * 60 * 60 * 1000; // 7 days ms
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: cookieMaxAge,
    });

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      data: {
        user: publicUser,
        token,
      },
    });
  } catch (err) {
    console.error("adminLogin error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error during login.",
    });
  }
};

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
