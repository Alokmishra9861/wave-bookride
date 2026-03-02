
import mongoose from "mongoose";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import User from "../models/User.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const seedDriver = async () => {
  try {
    await mongoose.connect(
      process.env.MONGO_URI || "mongodb://localhost:27017/wave"
    );
    console.log("✓ Connected to MongoDB");

    const existingDriver = await User.findOne({
      $or: [{ accountType: "driver" }, { role: "driver" }],
    });

    if (existingDriver) {
      console.log("✓ Driver already exists:");
      console.log("  Email:", existingDriver.email);
      console.log("  accountType:", existingDriver.accountType);
      console.log("  role:", existingDriver.role);

      // If driver exists but has wrong field, fix it
      if (
        !existingDriver.accountType ||
        existingDriver.accountType !== "driver"
      ) {
        existingDriver.accountType = "driver";
        await existingDriver.save();
        console.log("  ✓ Fixed: set accountType = driver");
      }

      await mongoose.disconnect();
      return;
    }

    // Create fresh driver
    const driver = new User({
      name: "Demo Driver",
      email: "driver@waveriders.com",
      password: "Driver@123", // will be hashed by pre-save hook
      accountType: "driver", // ← matches User model schema
      isActive: true,
      isVerified: true,
    });

    await driver.save();

    console.log("✓ Driver created successfully");
    console.log("─────────────────────────────");
    console.log("  Email   :", driver.email);
    console.log("  Password: Driver@123");
    console.log("  Role    : driver");
    console.log("─────────────────────────────");
    console.log("  Use these credentials on the Login page with Driver role selected");

    await mongoose.disconnect();
    console.log("✓ Disconnected");
  } catch (error) {
    console.error("✗ Seed failed:", error.message);
    process.exit(1);
  }
};

seedDriver();
