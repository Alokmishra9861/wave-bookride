  import mongoose from "mongoose";

  const driverSchema = new mongoose.Schema(
    {
      // User Reference
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: [true, "User reference is required"],
        unique: true,
      },

      // License & Documents
      licenseNumber: {
        type: String,
        required: [true, "License number is required"],
        unique: true,
      },

      licenseExpiry: {
        type: Date,
        required: [true, "License expiry is required"],
      },

      licenseDocument: {
        type: String, // URL to document
        required: true,
      },

      // Vehicle Info
      vehicle: {
        type: {
          type: String,
          enum: ["car", "sedan", "bike", "premium"],
          required: true,
        },
        make: {
          type: String,
          required: true,
        },
        model: {
          type: String,
          required: true,
        },
        year: {
          type: Number,
          required: true,
        },
        licensePlate: {
          type: String,
          required: true,
          unique: true,
        },
        color: String,
        seatingCapacity: {
          type: Number,
          enum: [1, 4, 5],
          required: true,
        },
        registrationDocument: String,
        insuranceDocument: String,
        insuranceExpiry: Date,
      },

      // Insurance
      insuranceCompany: String,
      insuranceNumber: String,
      insuranceExpiry: Date,

      // Vehicle Registration
      registrationNumber: String,
      registrationExpiry: Date,

      // Documents
      backgroundCheck: {
        completed: {
          type: Boolean,
          default: false,
        },
        date: Date,
        status: {
          type: String,
          enum: ["pending", "approved", "rejected"],
          default: "pending",
        },
      },

      // Status
      isApproved: {
        type: Boolean,
        default: false,
      },

      approvalDate: Date,

      isActive: {
        type: Boolean,
        default: true,
      },

      onlineStatus: {
        type: String,
        enum: ["online", "offline", "on_ride"],
        default: "offline",
      },

      lastSeenOnline: Date,

      // Location
      currentLocation: {
        type: {
          type: String,
          enum: ["Point"],
          default: "Point",
        },
        coordinates: {
          type: [Number], // [longitude, latitude]
          default: [0, 0],
        },
      },

      serviceArea: [
        {
          city: String,
          state: String,
        },
      ],

      // Rating & Stats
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

      totalEarnings: {
        type: Number,
        default: 0,
      },

      acceptanceRate: {
        type: Number,
        default: 100,
      },

      cancellationRate: {
        type: Number,
        default: 0,
      },

      completionRate: {
        type: Number,
        default: 100,
      },

      // Banking Details
      bankDetails: {
        accountHolderName: String,
        accountNumber: String,
        routingNumber: String,
        bankName: String,
        accountType: {
          type: String,
          enum: ["checking", "savings"],
        },
      },

      // Preferences
      preferences: {
        acceptRidesAutomatically: {
          type: Boolean,
          default: false,
        },
        preferredAreas: [String],
        minRideAcceptance: {
          type: Number,
          default: 0, // in miles
        },
        maxRideDistance: {
          type: Number,
          default: 50, // in miles
        },
      },

      // Documents Required
      requiredDocuments: {
        backgroundCheck: {
          type: Boolean,
          default: false,
        },
        licenseVerification: {
          type: Boolean,
          default: false,
        },
        vehicleInspection: {
          type: Boolean,
          default: false,
        },
        insuranceVerification: {
          type: Boolean,
          default: false,
        },
      },

      //availability schedule
      availability: {
        monday: {
          start: { type: String, default: "09:00" },
          end: { type: String, default: "21:00" },
          available: { type: Boolean, default: true },
        },
        tuesday: {
          start: { type: String, default: "09:00" },
          end: { type: String, default: "21:00" },
          available: { type: Boolean, default: true },
        },
        wednesday: {
          start: { type: String, default: "09:00" },
          end: { type: String, default: "21:00" },
          available: { type: Boolean, default: true },
        },
        thursday: {
          start: { type: String, default: "09:00" },
          end: { type: String, default: "21:00" },
          available: { type: Boolean, default: true },
        },
        friday: {
          start: { type: String, default: "09:00" },
          end: { type: String, default: "21:00" },
          available: { type: Boolean, default: true },
        },
        saturday: {
          start: { type: String, default: "09:00" },
          end: { type: String, default: "21:00" },
          available: { type: Boolean, default: true },
        },
        sunday: {
          start: { type: String, default: "09:00" },
          end: { type: String, default: "21:00" },
          available: { type: Boolean, default: true },
        },
      },

      // Emergency Contact
      emergencyContact: {
        name: String,
        phone: String,
        relationship: String,
      },

      // Certifications
      certifications: [
        {
          name: String,
          issuedDate: Date,
          expiryDate: Date,
          document: String,
        },
      ],

      // Violations
      violations: [
        {
          type: String,
          date: Date,
          severity: {
            type: String,
            enum: ["minor", "major", "critical"],
          },
          description: String,
        },
      ],
    },
    {
      timestamps: true,
    },
  );

  // ============================================
  // INDEXES
  // ============================================

  // NOTE: user, licenseNumber, vehicle.licensePlate are already indexed via unique:true
  driverSchema.index({ isApproved: 1 });
  driverSchema.index({ onlineStatus: 1 });
  driverSchema.index({ currentLocation: "2dsphere" }); // For geospatial queries
  driverSchema.index({ createdAt: -1 });

  // ============================================
  // METHODS
  // ============================================

  // Check if driver is available
  driverSchema.methods.isAvailable = function () {
    return (
      this.isApproved &&
      this.isActive &&
      this.onlineStatus === "online" &&
      !this.licenseExpired()
    );
  };

  // Check if license is expired
  driverSchema.methods.licenseExpired = function () {
    return new Date() > this.licenseExpiry;
  };

  // Get nearby drivers
  driverSchema.statics.getNearbyDrivers = function (
    latitude,
    longitude,
    maxDistance = 5,
  ) {
    return this.find({
      currentLocation: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [longitude, latitude],
          },
          $maxDistance: maxDistance * 1609.34, // Convert miles to meters
        },
      },
      isApproved: true,
      isActive: true,
      onlineStatus: "online",
    });
  };

  // Update location
  driverSchema.methods.updateLocation = async function (latitude, longitude) {
    this.currentLocation = {
      type: "Point",
      coordinates: [longitude, latitude],
    };
    this.lastSeenOnline = new Date();
    return await this.save();
  };

  const Driver = mongoose.model("Driver", driverSchema);

  export default Driver;
