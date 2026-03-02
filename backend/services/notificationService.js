import Notification from "../models/Notification.js";

export async function createNotification(userId, type, data = {}) {
  const n = await Notification.create({ user: userId, type, data });
  return n;
}

export async function getNotificationsForUser(
  userId,
  { limit = 50, skip = 0 } = {},
) {
  return Notification.find({ user: userId })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);
}

export async function markAsRead(notificationId) {
  return Notification.findByIdAndUpdate(
    notificationId,
    { read: true },
    { new: true },
  );
}

export default { createNotification, getNotificationsForUser, markAsRead };
