// controllers/admin/notificationController.js
import User from "../../models/User.js";

let notifs = [];
let nid = 1;

const seed = () => {
  if (notifs.length) return;
  notifs = [
    {
      _id: String(nid++),
      title: "System Maintenance",
      message: "Scheduled maintenance on Nov 1 at 2AM.",
      audience: "all",
      type: "system",
      read: false,
      createdAt: new Date(),
    },
    {
      _id: String(nid++),
      title: "New Promo Code RIDE20",
      message: "Get 20% off your next ride with RIDE20.",
      audience: "customers",
      type: "promo",
      read: false,
      createdAt: new Date(Date.now() - 3600000),
    },
    {
      _id: String(nid++),
      title: "Driver Bonus Week",
      message: "Complete 20 rides this week for $50 bonus.",
      audience: "drivers",
      type: "incentive",
      read: true,
      createdAt: new Date(Date.now() - 7200000),
    },
  ];
};

export const getNotifications = async (req, res) => {
  seed();
  const totalUsers = await User.countDocuments({ accountType: "customer" });
  const totalDrivers = await User.countDocuments({ accountType: "driver" });
  res.json({
    success: true,
    data: notifs,
    stats: {
      totalUsers,
      totalDrivers,
      unread: notifs.filter((n) => !n.read).length,
    },
  });
};

export const sendNotification = async (req, res) => {
  const { title, message, audience, type = "general" } = req.body;
  if (!title || !message)
    return res
      .status(400)
      .json({ success: false, message: "title and message are required" });
  const notif = {
    _id: String(nid++),
    title,
    message,
    audience,
    type,
    read: false,
    createdAt: new Date(),
  };
  notifs.unshift(notif);
  res.status(201).json({ success: true, data: notif });
};

export const markRead = async (req, res) => {
  const idx = notifs.findIndex((n) => n._id === req.params.id);
  if (idx === -1)
    return res
      .status(404)
      .json({ success: false, message: "Notification not found" });
  notifs[idx] = { ...notifs[idx], read: true };
  res.json({ success: true, data: notifs[idx] });
};
