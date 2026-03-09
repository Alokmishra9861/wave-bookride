import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    // Basic Info
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [50, "Name cannot exceed 50 characters"],
    },
    email: {
      type: String,
      required: false,
      unique: true,
      sparse: true, // allow multiple docs without email (phone-only users)
      lowercase: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please provide a valid email address",
      ],
    },

    // Phone (used for Firebase OTP auth)
    phone: {
      type: String,
      unique: true,
      sparse: true, // allow multiple docs without phone (email-only users)
      trim: true,
    },

    // Firebase UID — set when user authenticated via Firebase phone OTP
    firebaseUid: {
      type: String,
      unique: true,
      sparse: true,
      select: false,
    },

    // Password
    password: {
      type: String,
      required: false,
      minlength: [6, "Password must be at least 6 characters"],
      select: false, // Don't return password by default
    },

    // Profile
    profileImage: {
      type: String,
      default: null,
    },
    gender: {
      type: String,
      enum: ["male", "female", "other", "prefer_not_to_say"],
      default: "prefer_not_to_say",
    },
    dateOfBirth: {
      type: Date,
      default: null,
    },

    // Address
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: String,
    },

    // Account Info
    accountType: {
      type: String,
      enum: ["customer", "driver", "admin"],
      default: "customer",
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },

    // Preferences
    preferences: {
      rideReminders: {
        type: Boolean,
        default: true,
      },
      safetyAlerts: {
        type: Boolean,
        default: true,
      },
      promotions: {
        type: Boolean,
        default: false,
      },
      updates: {
        type: Boolean,
        default: true,
      },
    },

    // Stats
    totalRides: {
      type: Number,
      default: 0,
    },
    averageRating: {
      type: Number,
      default: 5,
      min: 1,
      max: 5,
    },
    totalSpent: {
      type: Number,
      default: 0,
    },

    // Emergency Contact
    emergencyContact: {
      name: String,
      phone: String,
      relationship: String,
    },

    // Security
    lastLogin: Date,
    passwordChangedAt: Date,
    passwordResetToken: String,
    passwordResetExpires: Date,

    // Wallet
    walletBalance: {
      type: Number,
      default: 0,
    },

    // Payment Methods
    paymentMethods: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "PaymentMethod",
      },
    ],

    // Favorites
    favoriteLocations: [
      {
        label: String,
        address: String,
        latitude: Number,
        longitude: Number,
      },
    ],

    // Ratings and Reviews
    ratedRides: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Booking",
      },
    ],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

// ============================================
// INDEXES
// ============================================

// NOTE: email is already indexed via unique:true in the field definition
userSchema.index({ createdAt: -1 });

// ============================================
// VIRTUALS
// ============================================

userSchema.virtual("initials").get(function () {
  return this.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();
});

// ============================================
// MIDDLEWARE (Pre-save hooks)
// ============================================

// Hash password before saving
// Hash password before saving
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  this.password = await bcrypt.hash(this.password, 10);
});

// ============================================
// METHODS
// ============================================

// Compare password
userSchema.methods.comparePassword = async function (password) {
  return await bcrypt.compare(password, this.password);
};

// Get public profile (without sensitive info)
userSchema.methods.getPublicProfile = function () {
  const userObj = this.toObject();
  delete userObj.password;
  delete userObj.passwordResetToken;
  delete userObj.passwordResetExpires;
  delete userObj.__v;
  return userObj;
};

const User = mongoose.model("User", userSchema);

export default User;
