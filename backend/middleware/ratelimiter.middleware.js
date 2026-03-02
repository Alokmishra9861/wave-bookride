// src/middleware/rateLimiter.middleware.js
import rateLimit from "express-rate-limit";

const msg = (m) => ({ success: false, message: m });

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: msg("Too many requests. Try again later."),
  standardHeaders: true,
  legacyHeaders: false,
});

export const otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  keyGenerator: (req) => req.body?.phone || req.ip,
  message: msg("Too many OTP requests. Wait 15 minutes."),
});

export const authLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  keyGenerator: (req) => req.body?.phone || req.ip,
  message: msg("Too many login attempts. Try again in an hour."),
});
