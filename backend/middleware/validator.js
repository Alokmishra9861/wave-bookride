import { body, validationResult, param, query } from "express-validator";

/**
 * Validation middleware that runs validators and returns errors
 */
export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation error",
      errors: errors.array(),
    });
  }
  next();
};

// ============================================
// VALIDATION RULES
// ============================================

/**
 * Register validation
 */
export const registerValidation = [
  body("name")
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("Name must be 2-50 characters"),
  body("email")
    .isEmail()
    .withMessage("Please provide a valid email")
    .normalizeEmail(),
  body("phone")
    .matches(/^\+?1?\d{9,15}$/)
    .withMessage("Please provide a valid phone number"),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters")
    .matches(/^(?=.*[A-Za-z])(?=.*\d)/)
    .withMessage("Password must contain letters and numbers"),
  body("accountType")
    .optional()
    .isIn(["customer", "driver"])
    .withMessage("Invalid account type"),
  validate,
];

/**
 * Login validation
 */
export const loginValidation = [
  body("email")
    .isEmail()
    .withMessage("Please provide a valid email")
    .normalizeEmail(),
  body("password").notEmpty().withMessage("Password is required"),
  validate,
];

/**
 * Update profile validation
 */
export const updateProfileValidation = [
  body("name")
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("Name must be 2-50 characters"),
  body("phone")
    .optional()
    .matches(/^\+?1?\d{9,15}$/)
    .withMessage("Please provide a valid phone number"),
  body("gender")
    .optional()
    .isIn(["male", "female", "other", "prefer_not_to_say"])
    .withMessage("Invalid gender"),
  body("dateOfBirth").optional().isISO8601().withMessage("Invalid date format"),
  validate,
];

/**
 * Create booking validation
 */
export const createBookingValidation = [
  body("pickupLocation.address")
    .notEmpty()
    .withMessage("Pickup address is required"),
  body("dropoffLocation.address")
    .notEmpty()
    .withMessage("Dropoff address is required"),
  body("rideType")
    .isIn(["car", "sedan", "bike", "premium"])
    .withMessage("Invalid ride type"),
  body("passengers")
    .isInt({ min: 1, max: 6 })
    .withMessage("Passengers must be 1-6"),
  body("totalFare")
    .isFloat({ min: 0 })
    .withMessage("Total fare must be a positive number"),
  body("paymentMethod")
    .isIn(["card", "wallet", "cash"])
    .withMessage("Invalid payment method"),
  validate,
];

/**
 * Rate booking validation
 */
export const rateBookingValidation = [
  param("id").isMongoId().withMessage("Invalid booking ID"),
  body("rating").isInt({ min: 1, max: 5 }).withMessage("Rating must be 1-5"),
  body("review")
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage("Review cannot exceed 500 characters"),
  validate,
];

/**
 * Search rides validation
 */
export const searchRidesValidation = [
  body("pickup").notEmpty().withMessage("Pickup location is required"),
  body("drop").notEmpty().withMessage("Dropoff location is required"),
  body("rideType")
    .optional()
    .isIn(["car", "sedan", "bike", "premium"])
    .withMessage("Invalid ride type"),
  body("passengers")
    .optional()
    .isInt({ min: 1, max: 6 })
    .withMessage("Passengers must be 1-6"),
  validate,
];

/**
 * Payment validation
 */
export const paymentValidation = [
  body("bookingId").isMongoId().withMessage("Invalid booking ID"),
  body("amount")
    .isFloat({ min: 0.01 })
    .withMessage("Amount must be greater than 0"),
  body("paymentMethod")
    .isIn(["card", "wallet", "cash"])
    .withMessage("Invalid payment method"),
  validate,
];
