// routes/adminRoutes/adminRouter.js
import express from "express";
import {
  authenticateToken,
  isAdmin,
} from "../../middleware/auth.middleware.js";
import { adminLogin } from "../../controllers/admin/adminController.js";

import dashboardRoutes from "./dashboardRoutes.js";
import userRoutes from "../../routes/customerRoutes/customerRoutes.js";
import driverRoutes from "../../routes/customerRoutes/driverRoutes.js";
import rideRoutes from "../../routes/customerRoutes/rideRoutes.js";
import paymentRoutes from "../../routes/customerRoutes/paymentRoutes.js";
// import analyticsRoutes from ""; // TODO: Create analyticsRoutes.js file
// import routePricingRoutes from "../../routes/customerRoutes/routePricingRoutes.js"; // TODO: Create routePricingRoutes.js file
// import supportRoutes from "../../routes/customerRoutes/supportRoutes.js"; // TODO: Create supportRoutes.js file
import notificationRoutes from "../../routes/customerRoutes/notificationRouter.js";
// import settingsRoutes from "../../routes/customerRoutes/settingsRoutes.js"; // TODO: Create settingsRoutes.js file

const router = express.Router();

// PUBLIC
router.post("/login", adminLogin);

// PROTECTED
router.use(authenticateToken, isAdmin);

router.use("/dashboard", dashboardRoutes);
router.use("/users", userRoutes);
router.use("/drivers", driverRoutes);
router.use("/rides", rideRoutes);
router.use("/payments", paymentRoutes);
// router.use("/analytics", analyticsRoutes); // TODO: Uncomment when analyticsRoutes.js is created
// router.use("/route-pricing", routePricingRoutes); // TODO: Uncomment when routePricingRoutes.js is created
// router.use("/support", supportRoutes); // TODO: Uncomment when supportRoutes.js is created
router.use("/notifications", notificationRoutes);
// router.use("/settings", settingsRoutes); // TODO: Uncomment when settingsRoutes.js is created

export default router;
