// src/models/RideType.model.js
import mongoose from "mongoose";

const rideTypeSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      enum: ["mini", "sedan", "suv", "shared"],
      required: true,
      unique: true,
    },
    name: { type: String, required: true },
    description: { type: String },
    capacity: { type: Number, required: true },
    baseFare: { type: Number, required: true },
    perKmRate: { type: Number, required: true },
    perMinRate: { type: Number, default: 0 },
    surgeMultiplier: { type: Number, default: 1.0 },
    isActive: { type: Boolean, default: true },
    iconUrl: { type: String, default: null },
  },
  { timestamps: true },
);

export default mongoose.model("RideType", rideTypeSchema);
