// routes/adminRoutes/notificationRoutes.js
import express from "express";
import {
  getNotifications,
  sendNotification,
  markRead,
  deleteNotification,
} from "../../controllers/admin/notificationController.js";

const router = express.Router();

router.get("/", getNotifications); // GET  /api/admin/notifications
router.post("/send", sendNotification); // POST /api/admin/notifications/send
router.patch("/:id/read", markRead); // PATCH /api/admin/notifications/:id/read
router.delete("/:id", deleteNotification); // DELETE /api/admin/notifications/:id

export default router;
