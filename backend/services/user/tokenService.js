// src/services/token.service.js

import jwt from "jsonwebtoken";
import crypto from "crypto";
import RefreshToken from "../../models/RefreshToken.js";

/**
 * 🔐 Sign Access Token
 * Includes both id and role for role-based access
 */
export function signAccessToken(user) {
  return jwt.sign(
    {
      id: user._id,
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    },
  );
}

/**
 * 🔁 Create Refresh Token
 */
export async function createRefreshToken(userId) {
  const token = crypto.randomBytes(64).toString("hex");

  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days

  await RefreshToken.create({
    token,
    user: userId,
    expiresAt,
  });

  return token;
}

/**
 * ✅ Verify Access Token
 */
export function verifyAccessToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET);
}

/**
 * 🔄 Rotate Refresh Token
 */
export async function rotateRefreshToken(oldToken) {
  const record = await RefreshToken.findOne({
    token: oldToken,
  }).populate("user");

  if (!record || record.expiresAt < new Date()) {
    throw new Error("Invalid or expired refresh token");
  }

  await RefreshToken.deleteOne({ _id: record._id });

  const newRefresh = await createRefreshToken(record.user._id);

  const accessToken = signAccessToken(record.user);

  return {
    accessToken,
    refreshToken: newRefresh,
  };
}

/**
 * 🚫 Revoke All Tokens (Logout Everywhere)
 */
export async function revokeAllTokens(userId) {
  await RefreshToken.deleteMany({ user: userId });
}
