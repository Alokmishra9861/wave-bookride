import mongoose from "mongoose";

const driverSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    // Name
    firstName: {
      type: String,
      required: true,
    },

    middleName: String,

    lastName: {
      type: String,
      required: true,
    },

    // License
    licenseNumber: {
      type: String,
      required: true,
      unique: true,
    },

    dlState: {
      type: String,
      required: true,
    },

    ssnLast4: {
      type: String,
      required: true,
      match: [/^\d{4}$/, "SSN must be last 4 digits"],
    },

    // Vehicle
    vehicle: {
      model: {
        type: String,
        required: true,
      },

      plateNumber: {
        type: String,
        required: true,
        unique: true,
      },
    },

    // Documents
    documents: {
      dlFront: String,
      vehicleRegistration: String,
      insuranceCertificate: String,
    },

    // Checkr verification
    checkrCandidateId: String,

    backgroundCheckStatus: {
      type: String,
      enum: ["pending", "clear", "consider", "suspended"],
      default: "pending",
    },

    // Admin approval
    driverStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },

    // Driver availability
    isOnline: {
      type: Boolean,
      default: false,
    },

    // Location tracking
    currentLocation: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number],
        default: [0, 0],
      },
    },
  },
  { timestamps: true },
);

// Geo index
driverSchema.index({ currentLocation: "2dsphere" });

export default mongoose.model("Driver", driverSchema);
