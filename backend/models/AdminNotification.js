import mongoose from "mongoose";

const adminNotificationSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    // who this was sent to
    audience: {
      type: String,
      enum: ["all", "customers", "drivers"],
      default: "all",
    },
    // notification category
    type: {
      type: String,
      enum: ["general", "system", "promo", "incentive", "alert"],
      default: "general",
    },
    // admin who sent it
    sentBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    // soft "read" flag for the admin panel list
    read: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

export default mongoose.model("AdminNotification", adminNotificationSchema);
