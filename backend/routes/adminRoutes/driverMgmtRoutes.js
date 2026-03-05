// routes/adminRoutes/driverMgmtRoutes.js
import express from "express";
import {
  getDriverStats,
  getDrivers,
  getDriverById,
  updateDriverVerification,
} from "../../controllers/admin/driverMgmtController.js";

const router = express.Router();

router.get("/stats", getDriverStats); // GET /api/admin/drivers/stats
router.get("/", getDrivers); // GET /api/admin/drivers
router.get("/:id", getDriverById); // GET /api/admin/drivers/:id
router.patch("/:id/verification", updateDriverVerification); // PATCH /api/admin/drivers/:id/verification

export default router;
