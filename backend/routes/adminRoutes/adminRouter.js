// routes/adminRoutes/adminRouter.js
import express from "express";
import {
  authenticateToken,
  isAdmin,
} from "../../middleware/auth.middleware.js";
import { adminLogin } from "../../controllers/admin/adminController.js";

import dashboardRoutes from "./dashboardRoutes.js";
import userMgmtRoutes from "./userMgmtRoutes.js";
import driverMgmtRoutes from "./driverMgmtRoutes.js";
import rideMgmtRoutes from "./rideMgmtRoutes.js";
import paymentMgmtRoutes from "./paymentMgmtRoutes.js";
import analyticsRoutes from "./analyticsRoutes.js";
import routePricingRoutes from "./routePricingRoutes.js";
import supportRoutes from "./supportRoutes.js";
import settingsRoutes from "./settingsRoutes.js";
import notificationRoutes from "../../routes/customerRoutes/notificationRouter.js";

const router = express.Router();

// ── Public ─────────────────────────────────────────────────────────────────
router.post("/login", adminLogin);

// ── Protected (admin only) ──────────────────────────────────────────────────
router.use(authenticateToken, isAdmin);

router.use("/dashboard", dashboardRoutes);
router.use("/users", userMgmtRoutes);
router.use("/drivers", driverMgmtRoutes);
router.use("/rides", rideMgmtRoutes);
router.use("/payments", paymentMgmtRoutes);
router.use("/analytics", analyticsRoutes);
router.use("/route-pricing", routePricingRoutes);
router.use("/support", supportRoutes);
router.use("/settings", settingsRoutes);
router.use("/notifications", notificationRoutes);

export default router;
