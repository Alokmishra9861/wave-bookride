// routes/adminRoutes/settingsRoutes.js
import express from "express";
import {
  getSettings,
  updateSettings,
  changePassword,
} from "../../controllers/admin/settingsController.js";

const router = express.Router();

router.get("/", getSettings); // GET /api/admin/settings
router.patch("/", updateSettings); // PATCH /api/admin/settings
router.post("/change-password", changePassword); // POST /api/admin/settings/change-password

export default router;
