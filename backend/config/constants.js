// Application-wide constants
export const SURGE_WINDOWS = [
  { start: 7, end: 10, multiplier: 1.25 },
  { start: 17, end: 20, multiplier: 1.5 },
];

export const CANCELLABLE_STATUSES = ["pending", "confirmed"];

export const OTP_EXPIRES_MINUTES = 10;
export const OTP_MAX_ATTEMPTS = 3;
export const OTP_LENGTH = 6;

export default {
  SURGE_WINDOWS,
  CANCELLABLE_STATUSES,
  OTP_EXPIRES_MINUTES,
  OTP_MAX_ATTEMPTS,
  OTP_LENGTH,
};
