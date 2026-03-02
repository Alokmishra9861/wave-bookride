
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import User from "../models/User.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env") });

async function seedCustomer() {
  try {
    await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/wave");

    const email = "customer@waveriders.com";
    const existing = await User.findOne({ email });
    const password = "Customer@123";
    // phone field removed (not in User schema)

    if (existing) {
      // if a customer already exists, just reset the password to the known value
      existing.password = password; // pre-save hook will hash
      existing.accountType = "customer";
      existing.isActive = true;
      await existing.save();
      console.log("✓ Customer already exists, password reset");
      console.log("─────────────────────────────");
      console.log("  Email   :", existing.email);
      console.log("  Password: Customer@123");
      console.log("  Role    : customer");
      console.log("─────────────────────────────");
      await mongoose.disconnect();
      return;
    }

    // password will be hashed by the model hook
    const customer = await User.create({
      name: "Demo Customer",
      email,
      password,
      accountType: "customer",
      isActive: true,
      isVerified: true,
    });

    console.log("✓ Customer created successfully");
    console.log("─────────────────────────────");
    console.log("  Email   :", customer.email);
    console.log("  Password: Customer@123");
    console.log("  Role    : customer");
    console.log("─────────────────────────────");
    await mongoose.disconnect();
  } catch (err) {
    console.error("✗ Seed failed:", err.message);
    process.exit(1);
  }
}

seedCustomer();

