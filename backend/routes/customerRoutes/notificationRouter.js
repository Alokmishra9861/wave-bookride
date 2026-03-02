import express from "express";
import {
  getNotifications,
  markRead,
} from "../../controllers/customer/notificationController.js";
import { protect } from "../../middleware/auth.middleware.js";

const router = express.Router();

router.use(protect);
router.get("/",          getNotifications);
router.patch("/:id/read", markRead);

export default router;