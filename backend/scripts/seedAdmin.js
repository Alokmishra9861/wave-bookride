import mongoose from "mongoose";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import User from "../models/User.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const MONGODB_URI = process.env.MONGO_URI || "mongodb://localhost:27017/wave";

const seedAdmin = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("✓ Connected to MongoDB");

    const existingAdmin = await User.findOne({
      $or: [{ accountType: "admin" }, { role: "admin" }],
    });

    if (existingAdmin) {
      console.log("✓ Admin already exists:");
      console.log("  Email:", existingAdmin.email);
      console.log("  accountType:", existingAdmin.accountType);
      console.log("  role:", existingAdmin.role);
      console.log(
        "\n  If login fails, run this script with --reset flag to recreate",
      );

      // If admin exists but has wrong field, fix it
      if (!existingAdmin.accountType || existingAdmin.accountType !== "admin") {
        existingAdmin.accountType = "admin";
        await existingAdmin.save();
        console.log("  ✓ Fixed: set accountType = admin");
      }

      await mongoose.disconnect();
      return;
    }

    // Create fresh admin
    const admin = new User({
      name: "Admin",
      email: "admin@wave.com",
      password: "Admin@1234", // will be hashed by pre-save hook
      accountType: "admin", // ← matches User model schema
      isActive: true,
      isVerified: true,
    });

    await admin.save();

    console.log("✓ Admin created successfully");
    console.log("─────────────────────────────");
    console.log("  Email   :", admin.email);
    console.log("  Password: Admin@1234");
    console.log("  Role    : admin");
    console.log("─────────────────────────────");
    console.log(
      "  Use these credentials on the Login page with Admin role selected",
    );

    await mongoose.disconnect();
    console.log("✓ Disconnected");
  } catch (error) {
    console.error("✗ Seed failed:", error.message);
    process.exit(1);
  }
};

seedAdmin();
