// routes/adminRoutes/userMgmtRoutes.js
import express from "express";
import {
  getUsers,
  getUserById,
  toggleUserStatus,
  getUserRides,
} from "../../controllers/admin/userMgmtController.js";

const router = express.Router();

router.get("/", getUsers); // GET /api/admin/users
router.get("/:id", getUserById); // GET /api/admin/users/:id
router.patch("/:id/status", toggleUserStatus); // PATCH /api/admin/users/:id/status
router.get("/:id/rides", getUserRides); // GET /api/admin/users/:id/rides

export default router;
