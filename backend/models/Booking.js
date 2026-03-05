import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    // Customer Info
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Customer is required"],
    },

    // Location
    pickupLocation: {
      address: {
        type: String,
        required: [true, "Pickup address is required"],
      },
      latitude: Number,
      longitude: Number,
      city: String,
    },

    dropoffLocation: {
      address: {
        type: String,
        required: [true, "Dropoff address is required"],
      },
      latitude: Number,
      longitude: Number,
      city: String,
    },

    // Ride Details
    rideType: {
      type: String,
      enum: ["car", "sedan", "bike", "premium"],
      required: [true, "Ride type is required"],
    },

    passengers: {
      type: Number,
      required: [true, "Number of passengers is required"],
      min: 1,
      max: 6,
    },

    // Driver Info
    driver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Driver",
      default: null,
    },

    driverDetails: {
      name: String,
      phone: String,
      rating: Number,
      vehicle: String,
      licensePlate: String,
      profileImage: String,
    },

    // Timing
    scheduledTime: {
      type: Date,
      default: null,
    },

    pickupTime: Date,
    dropoffTime: Date,

    // Distance & Duration
    distance: {
      type: Number, // in km
      default: 0,
    },

    duration: {
      type: Number, // in minutes
      default: 0,
    },

    estimatedDistance: Number,
    estimatedDuration: Number,

    // Pricing
    fareBreakdown: {
      baseFare: { type: Number, default: 0 },
      distanceFare: { type: Number, default: 0 },
      timeFare: { type: Number, default: 0 },
      surgePricing: { type: Number, default: 0 },
      discount: { type: Number, default: 0 },
      tax: { type: Number, default: 0 },
    },

    totalFare: {
      type: Number,
      required: [true, "Total fare is required"],
      min: 0,
    },

    // Payment
    paymentMethod: {
      type: String,
      enum: ["card", "wallet", "cash"],
      required: true,
    },

    paymentStatus: {
      type: String,
      enum: ["pending", "completed", "failed", "refunded"],
      default: "pending",
    },

    transactionId: String,

    // Status
    status: {
      type: String,
      enum: [
        "requested",
        "accepted",
        "arrived",
        "ongoing",
        "completed",
        "cancelled",
      ],
      default: "requested",
    },

    cancellationReason: String,
    cancelledBy: {
      type: String,
      enum: ["customer", "driver", "admin"],
    },

    // Route
    route: [
      {
        latitude: Number,
        longitude: Number,
        timestamp: Date,
      },
    ],

    // Ratings & Reviews
    customerRating: {
      rating: { type: Number, min: 1, max: 5 },
      review: String,
      timestamp: Date,
    },

    driverRating: {
      rating: { type: Number, min: 1, max: 5 },
      review: String,
      timestamp: Date,
    },

    // Safety
    emergencyCalled: { type: Boolean, default: false },
    safetyIssues: [String],

    // Additional
    notes: String,
    promoCode: String,
    accessibilityNeeds: String,

    // ── Booking Reference (human-readable ID) ──────────────────────────────
    bookingRef: {
      type: String,
      unique: true,
      sparse: true, // allows null during construction; set in pre-save
      default: null,
    },

    // ── OTP for ride start ──────────────────────────────────────────────────
    // Auto-generated on booking creation, driver uses it to start the ride
    rideOtp: {
      type: String,
      default: null,
      select: false, // never returned in normal API responses
    },
  },
  {
    timestamps: true,
  },
);

// ============================================
// INDEXES
// ============================================

bookingSchema.index({ customer: 1, createdAt: -1 });
bookingSchema.index({ driver: 1, createdAt: -1 });
bookingSchema.index({ status: 1 });
bookingSchema.index({ createdAt: -1 });

// ============================================
// PRE-SAVE HOOKS
// ============================================

// Auto-generate OTP and bookingRef whenever a new booking is created
bookingSchema.pre("save", async function () {
  if (this.isNew) {
    if (!this.rideOtp) {
      this.rideOtp = Math.floor(100000 + Math.random() * 900000).toString();
    }
    if (!this.bookingRef) {
      const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
      const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
      this.bookingRef = `WV-${date}-${rand}`;
    }
  }
});

// ============================================
// METHODS
// ============================================

// Calculate fare from base rates
bookingSchema.methods.calculateFare = function (baseRates) {
  const { baseFare, perMile, perMin } = baseRates;

  const distanceFare = this.distance * perMile;
  const timeFare = (this.duration / 60) * perMin;
  const subtotal = baseFare + distanceFare + timeFare;

  const surge = this.fareBreakdown.surgePricing || 0;
  const discount = this.fareBreakdown.discount || 0;
  const tax = (subtotal + surge - discount) * 0.1;
  const total = subtotal + surge - discount + tax;

  this.fareBreakdown = {
    baseFare,
    distanceFare,
    timeFare,
    surgePricing: surge,
    discount,
    tax,
  };
  this.totalFare = Math.round(total * 100) / 100;

  return this.totalFare;
};

// Can booking be cancelled?
bookingSchema.methods.canBeCancelled = function () {
  return ["requested", "accepted"].includes(this.status);
};

// Elapsed time in minutes
bookingSchema.methods.getElapsedTime = function () {
  const start = this.pickupTime || this.createdAt;
  const end = this.dropoffTime || new Date();
  return Math.floor((end - start) / 60000);
};

// Get OTP (bypasses the select:false for internal use)
bookingSchema.methods.getOtp = async function () {
  const doc = await this.constructor.findById(this._id).select("+rideOtp");
  return doc?.rideOtp;
};

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;
