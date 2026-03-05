// controllers/admin/notificationController.js
import AdminNotification from "../../models/AdminNotification.js";
import User from "../../models/User.js";

// ─── GET /api/admin/notifications ────────────────────────────────────────────
// Returns all broadcast notifications + aggregate stats
export const getNotifications = async (req, res) => {
  try {
    const [notifs, totalUsers, totalDrivers, unread] = await Promise.all([
      AdminNotification.find()
        .sort({ createdAt: -1 })
        .populate("sentBy", "name email")
        .lean(),
      User.countDocuments({ accountType: "customer" }),
      User.countDocuments({ accountType: "driver" }),
      AdminNotification.countDocuments({ read: false }),
    ]);

    res.json({
      success: true,
      data: notifs,
      stats: { totalUsers, totalDrivers, unread },
    });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// ─── POST /api/admin/notifications/send ──────────────────────────────────────
// Create & broadcast a new notification
export const sendNotification = async (req, res) => {
  try {
    const { title, message, audience = "all", type = "general" } = req.body;

    if (!title?.trim() || !message?.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "title and message are required" });
    }

    const notif = await AdminNotification.create({
      title: title.trim(),
      message: message.trim(),
      audience,
      type,
      sentBy: req.userId,
    });

    const populated = await notif.populate("sentBy", "name email");

    res.status(201).json({ success: true, data: populated });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// ─── PATCH /api/admin/notifications/:id/read ─────────────────────────────────
// Mark a single notification as read in the admin panel
export const markRead = async (req, res) => {
  try {
    const notif = await AdminNotification.findByIdAndUpdate(
      req.params.id,
      { read: true },
      { new: true },
    );

    if (!notif) {
      return res
        .status(404)
        .json({ success: false, message: "Notification not found" });
    }

    res.json({ success: true, data: notif });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// ─── DELETE /api/admin/notifications/:id ─────────────────────────────────────
export const deleteNotification = async (req, res) => {
  try {
    const notif = await AdminNotification.findByIdAndDelete(req.params.id);

    if (!notif) {
      return res
        .status(404)
        .json({ success: false, message: "Notification not found" });
    }

    res.json({ success: true, message: "Notification deleted" });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};
