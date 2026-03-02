// src/services/otp.service.js
import twilio from "twilio";
import Otp from "../../models/Otp.js";
import logger from "../../config/logger.js";
import {
  OTP_EXPIRES_MINUTES,
  OTP_MAX_ATTEMPTS,
  OTP_LENGTH,
} from "../../config/constants.js";

const twilioClient =
  process.env.TWILIO_ACCOUNT_SID &&
  !process.env.TWILIO_ACCOUNT_SID.startsWith("AC000")
    ? twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
    : null;

function generateCode(len = OTP_LENGTH) {
  return Array.from({ length: len }, () => Math.floor(Math.random() * 10)).join(
    "",
  );
}

export async function sendOtp(phone, purpose = "login") {
  // Invalidate existing unused OTPs for this phone
  await Otp.updateMany({ phone, verified: false }, { verified: true });

  const code = generateCode();
  const expiresAt = new Date(Date.now() + OTP_EXPIRES_MINUTES * 60 * 1000);

  await Otp.create({ phone, code, purpose, expiresAt });

  if (twilioClient) {
    await twilioClient.messages.create({
      body: `Your Ridebook OTP: ${code}. Valid ${OTP_EXPIRES_MINUTES} min. Do not share.`,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phone,
    });
    logger.info(`OTP SMS sent to ${phone}`);
  } else {
    logger.warn(`[DEV] OTP for ${phone} → ${code}`);
  }

  return { expiresIn: OTP_EXPIRES_MINUTES };
}

export async function verifyOtp(phone, code) {
  const record = await Otp.findOne({
    phone,
    verified: false,
    expiresAt: { $gt: new Date() },
  }).sort({ createdAt: -1 });

  if (!record)
    return {
      valid: false,
      reason: "OTP expired or not found. Request a new one.",
    };

  if (record.attempts >= OTP_MAX_ATTEMPTS) {
    await record.updateOne({ verified: true });
    return {
      valid: false,
      reason: "Too many incorrect attempts. Request a new OTP.",
    };
  }

  if (record.code !== code) {
    await record.updateOne({ $inc: { attempts: 1 } });
    const left = OTP_MAX_ATTEMPTS - record.attempts - 1;
    return { valid: false, reason: `Incorrect OTP. ${left} attempt(s) left.` };
  }

  await record.updateOne({ verified: true });
  return { valid: true };
}
