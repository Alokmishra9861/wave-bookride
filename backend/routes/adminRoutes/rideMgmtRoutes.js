// routes/adminRoutes/rideMgmtRoutes.js
import express from "express";
import {
  getRides,
  getRideById,
  assignDriver,
  cancelRide,
} from "../../controllers/admin/rideMgmtController.js";

const router = express.Router();

router.get("/", getRides); // GET /api/admin/rides
router.get("/:id", getRideById); // GET /api/admin/rides/:id
router.patch("/:id/assign", assignDriver); // PATCH /api/admin/rides/:id/assign
router.patch("/:id/cancel", cancelRide); // PATCH /api/admin/rides/:id/cancel

export default router;
