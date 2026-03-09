import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import compression from "compression";

// Load environment variables FIRST
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGO_URI || "mongodb://localhost:27017/wave";
const NODE_ENV = process.env.NODE_ENV || "development";

// ============================================
// STRIPE WEBHOOK (must be BEFORE express.json)
// ============================================
// express.raw preserves the raw Buffer that Stripe needs for signature verification
import { handleWebhook } from "./controllers/customer/stripeController.js";
app.post("/webhook", express.raw({ type: "application/json" }), handleWebhook);

// ============================================
// MIDDLEWARE
// ============================================

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));
app.use(cookieParser());
app.use(helmet());
app.use(compression());

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, curl, Postman, Render health-checks)
    if (!origin) return callback(null, true);
    // Allow any localhost port in development
    if (/^http:\/\/localhost:\d+$/.test(origin)) return callback(null, true);
    // Build allowed list from comma-separated ALLOWED_ORIGINS env var
    // e.g. ALLOWED_ORIGINS=https://wave-bookride.onrender.com,https://wave-frontend.vercel.app
    const allowedOrigins = (
      process.env.ALLOWED_ORIGINS ||
      process.env.FRONTEND_URL ||
      ""
    )
      .split(",")
      .map((o) => o.trim())
      .filter(Boolean);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error(`CORS: origin ${origin} not allowed`));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};
app.use(cors(corsOptions));

// ============================================
// ROUTES IMPORT
// ============================================

import authRoutes from "./routes/customerRoutes/authRoutes.js";
import firebaseAuthRoutes from "./routes/customerRoutes/firebaseAuthRoutes.js";
import bookingRoutes from "./routes/customerRoutes/bookingRoutes.js";
import rideRoutes from "./routes/customerRoutes/rideRoutes.js";
import customerRoutes from "./routes/customerRoutes/customerRoutes.js";
import driverRoutes from "./routes/customerRoutes/driverRoutes.js";
import paymentRoutes from "./routes/customerRoutes/paymentRoutes.js";
import notificationRoutes from "./routes/customerRoutes/notificationRouter.js";
import adminRoutes from "./routes/adminRoutes/adminRouter.js";
import driverPanelRoutes from "./routes/driver/driverRouter.js";

import { errorHandler } from "./middleware/errorhandler.js";
import { requestLogger } from "./middleware/requestlogger.js";

app.use(requestLogger);

// ============================================
// HEALTH CHECK
// ============================================

app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    timestamp: new Date().toISOString(),
    environment: NODE_ENV,
    uptime: process.uptime(),
  });
});

// ============================================
// ROUTES
// ============================================

app.use("/api/auth", authRoutes);
app.use("/api/auth", firebaseAuthRoutes); // Firebase phone OTP
app.use("/api/customer", customerRoutes);
app.use("/api/rides", rideRoutes);
app.use("/api/bookings", bookingRoutes); // booking CRUD + OTP endpoints live here
app.use("/api/payments", paymentRoutes); // Stripe payment intent
app.use("/api/notifications", notificationRoutes);
app.use("/api/drivers", driverRoutes);
app.use("/api/driver", driverPanelRoutes);
app.use("/api/admin", adminRoutes);

// (Stripe webhook is registered at the top of this file, before express.json middleware)

// ============================================
// 404 + ERROR HANDLERS
// ============================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
    path: req.originalUrl,
  });
});

app.use(errorHandler);

// ============================================
// DATABASE + START
// ============================================

const connectDatabase = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("✓ MongoDB connected");
  } catch (error) {
    console.error("✗ MongoDB connection failed:", error.message);
    process.exit(1);
  }
};

const startServer = async () => {
  await connectDatabase();
  app.listen(PORT, () => {
    console.log(`\n🚀 Server running at http://localhost:${PORT}`);
    console.log(`   Auth          → /api/auth`);
    console.log(`   Customer      → /api/customer`);
    console.log(`   Rides         → /api/rides`);
    console.log(`   Bookings      → /api/bookings`);
    console.log(`   Payments      → /api/payments`);
    console.log(`   Notifications → /api/notifications`);
    console.log(`   Drivers       → /api/drivers`);
    console.log(`   Driver panel  → /api/driver`);
    console.log(`   Admin panel   → /api/admin`);
    console.log(`   Health        → /api/health\n`);
  });
};

startServer();

export default app;
