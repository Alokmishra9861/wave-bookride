import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Driver from "../../models/Drivers.js";
import User from "../../models/User.js";
import mongoose from "mongoose";

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRE = process.env.JWT_EXPIRE || "7d";

/*
==============================
REGISTER DRIVER
POST /api/drivers/register
==============================
*/
export const registerDriver = async (req, res) => {
  try {
    let {
      email,
      password,
      firstName,
      middleName,
      lastName,
      licenseNumber,
      dlState,
      ssn,
      vehicleModel,
      plateNumber,
    } = req.body;

    if (
      !email ||
      !password ||
      !firstName ||
      !lastName ||
      !licenseNumber ||
      !dlState ||
      !ssn ||
      !vehicleModel ||
      !plateNumber
    ) {
      return res.status(400).json({
        success: false,
        message: "All required fields must be provided",
      });
    }

    email = email.toLowerCase();

    // SSN validation
    if (!/^\d{9}$/.test(ssn)) {
      return res.status(400).json({
        success: false,
        message: "SSN must be exactly 9 digits",
      });
    }

    const ssnLast4 = ssn.slice(-4);

    // Check existing user
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    const fullName = `${firstName} ${middleName || ""} ${lastName}`.trim();

    // Create user (password hashed by User model pre-save hook)
    const user = await User.create({
      name: fullName,
      email,
      password,
      accountType: "driver",
    });

    // Create driver profile
    const driver = await Driver.create({
      user: user._id,
      firstName,
      middleName,
      lastName,
      licenseNumber,
      dlState,
      ssnLast4,

      vehicle: {
        model: vehicleModel,
        plateNumber,
      },

      driverStatus: "pending",
      backgroundCheckStatus: "pending",
    });

    res.status(201).json({
      success: true,
      message: "Driver registered successfully. Awaiting verification.",
      driverId: driver._id,
    });
  } catch (error) {
    console.error("Driver Register Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Duplicate field detected",
      });
    }

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

/*
==============================
LOGIN DRIVER
POST /api/drivers/login
==============================
*/
export const loginDriver = async (req, res) => {
  try {
    let { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password required",
      });
    }

    email = email.toLowerCase();

    // Find user
    const user = await User.findOne({ email }).select("+password");

    console.log("Login Attempt:", user);

    if (!user || user.accountType !== "driver") {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }
    console.log("Entered password:", password);
    console.log("DB password:", user.password);

    const isMatch = await bcrypt.compare(password, user.password);

    console.log("Password match:", isMatch);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    // Get driver profile
    const driver = await Driver.findOne({ user: user._id });

    if (!driver) {
      return res.status(404).json({
        success: false,
        message: "Driver profile not found",
      });
    }

    // Check approval
    if (driver.driverStatus !== "approved") {
      return res.status(403).json({
        success: false,
        message: "Driver not approved by admin yet",
      });
    }

    if (driver.backgroundCheckStatus !== "clear") {
      return res.status(403).json({
        success: false,
        message: "Background check not cleared",
      });
    }

    // Generate JWT
    const token = jwt.sign(
      {
        userId: user._id,
        role: "driver",
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRE },
    );

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      driver: {
        id: driver._id,
        name: `${driver.firstName} ${driver.lastName}`,
        vehicle: driver.vehicle,
        status: driver.driverStatus,
      },
    });
  } catch (error) {
    console.error("Driver Login Error:", error);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

/*
==============================
UPDATE DRIVER PROFILE
PUT /api/driver/profile
Requires: Authorization: Bearer <token>
==============================
*/
export const updateDriverProfile = async (req, res) => {
  try {
    const userId = req.userId; // set by auth middleware

    const {
      firstName,
      middleName,
      lastName,
      licenseNumber,
      dlState,
      vehicleModel,
      plateNumber,
      latitude,
      longitude,
      isOnline,
    } = req.body;

    const driver = await Driver.findOne({ user: userId });

    if (!driver) {
      return res.status(404).json({
        success: false,
        message: "Driver profile not found",
      });
    }

    // Update allowed fields
    if (firstName !== undefined) driver.firstName = firstName.trim();
    if (middleName !== undefined) driver.middleName = middleName.trim();
    if (lastName !== undefined) driver.lastName = lastName.trim();
    if (licenseNumber !== undefined)
      driver.licenseNumber = licenseNumber.trim();
    if (dlState !== undefined) driver.dlState = dlState.trim();
    if (vehicleModel !== undefined) driver.vehicle.model = vehicleModel.trim();
    if (plateNumber !== undefined)
      driver.vehicle.plateNumber = plateNumber.trim();
    if (typeof isOnline === "boolean") driver.isOnline = isOnline;

    // Location update
    if (latitude !== undefined && longitude !== undefined) {
      driver.currentLocation = {
        type: "Point",
        coordinates: [parseFloat(longitude), parseFloat(latitude)],
      };
    }

    await driver.save({ validateBeforeSave: false });

    // Sync full name on User document as well
    if (firstName !== undefined || lastName !== undefined) {
      const fullName =
        `${driver.firstName} ${driver.middleName || ""} ${driver.lastName}`.trim();
      await User.findByIdAndUpdate(userId, { name: fullName });
    }

    const updated = await Driver.findOne({ user: userId }).populate(
      "user",
      "name email profileImage",
    );

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      driver: updated,
    });
  } catch (error) {
    console.error("Update Driver Profile Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "License number or plate number already in use",
      });
    }

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
