import mongoose from "mongoose";

const rideSchema = new mongoose.Schema({
  driverId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Driver",
  },
  pickup: String,
  drop: String,
  departureDate: Date,
  farePerSeat: Number,
  totalSeats: Number,
  availableSeats: Number,
  status: {
    type: String,
    enum: ["SCHEDULED", "ONGOING", "COMPLETED"],
    default: "SCHEDULED",
  },
});

export default mongoose.model("Ride", rideSchema);
