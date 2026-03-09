// backend/controllers/customer/firebaseAuthController.js
//
// Handles phone-OTP login/registration via Firebase Authentication.
//
// Flow:
//  1. Client completes Firebase phone-OTP flow and receives a Firebase ID token.
//  2. Client sends  POST /api/auth/firebase-phone  { idToken, name? }
//  3. This controller verifies the Firebase ID token using Firebase Admin SDK.
//  4. Extracts the verified phone number from the decoded token.
//  5. Looks up or creates a User with that phone / firebaseUid.
//  6. Issues our own JWT (same as email/password login) and sets it as
//     an httpOnly cookie so the existing AuthContext works unchanged.

import admin from "../../config/firebase.js";
import User from "../../models/User.js";
import jwt from "jsonwebtoken";
import { asyncHandler } from "../../middleware/errorhandler.js";
import logger from "../../config/logger.js";

const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret_key";
const JWT_EXPIRE = process.env.JWT_EXPIRE || "7d";
const REFRESH_TOKEN_EXPIRE = process.env.REFRESH_TOKEN_EXPIRE || "30d";
const IS_PROD = process.env.NODE_ENV === "production";

const makeToken = (user) =>
  jwt.sign({ userId: user._id, accountType: user.accountType }, JWT_SECRET, {
    expiresIn: JWT_EXPIRE,
  });

const makeRefreshToken = (userId) =>
  jwt.sign({ userId }, JWT_SECRET, { expiresIn: REFRESH_TOKEN_EXPIRE });

/**
 * POST /api/auth/firebase-phone
 * Body: { idToken: string, name?: string, accountType?: "customer" | "driver" }
 */
export const firebasePhoneAuth = asyncHandler(async (req, res) => {
  const { idToken, name, accountType } = req.body;

  if (!idToken) {
    return res.status(400).json({
      success: false,
      message: "Firebase ID token is required",
    });
  }

  // ── 1. Verify Firebase ID token ──────────────────────────────────────────
  let decodedToken;
  try {
    decodedToken = await admin.auth().verifyIdToken(idToken);
  } catch (err) {
    logger.warn("Firebase token verification failed:", err.message);
    return res.status(401).json({
      success: false,
      message: "Invalid or expired Firebase token",
    });
  }

  const { uid: firebaseUid, phone_number: phone } = decodedToken;

  if (!phone) {
    return res.status(400).json({
      success: false,
      message: "No phone number associated with this Firebase token",
    });
  }

  // ── 2. Find or create user ────────────────────────────────────────────────
  let user = await User.findOne({ $or: [{ firebaseUid }, { phone }] });

  const userAccountType =
    accountType && ["customer", "driver"].includes(accountType)
      ? accountType
      : "customer";

  if (!user) {
    // New user — create a minimal record (no email/password required)
    user = await User.create({
      name: name?.trim() || `User ${phone.slice(-4)}`,
      phone,
      firebaseUid,
      accountType: userAccountType,
      isVerified: true, // phone number verified by Firebase
    });
    logger.info(
      `New ${userAccountType} registered via Firebase phone: ${phone}`,
    );
  } else {
    // Returning user — patch firebaseUid if not already stored
    if (!user.firebaseUid) {
      user.firebaseUid = firebaseUid;
      await user.save();
    }
    // Always update lastLogin
    user.lastLogin = new Date();
    await user.save();
    logger.info(`${userAccountType} logged in via Firebase phone: ${phone}`);
  }

  // ── 3. Issue our own JWT ──────────────────────────────────────────────────
  const token = makeToken(user);
  const refreshToken = makeRefreshToken(user._id);

  // Set httpOnly cookie (same pattern as email/password login)
  res.cookie("token", token, {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: IS_PROD ? "strict" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in ms
  });

  return res.status(200).json({
    success: true,
    message:
      user.createdAt === user.updatedAt
        ? "Registration successful"
        : "Login successful",
    data: {
      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
        email: user.email || null,
        accountType: user.accountType,
        isVerified: user.isVerified,
        profileImage: user.profileImage || null,
      },
      token,
      refreshToken,
    },
  });
});
