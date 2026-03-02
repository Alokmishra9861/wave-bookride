// Lightweight helper to create a notification and optionally emit via sockets
import notificationService from "../services/notificationService.js";
import { emitNotification } from "../sockets/notificationSocket.js";

export async function notify(io, userId, type, data = {}) {
  const n = await notificationService.createNotification(userId, type, data);
  if (io) {
    emitNotification(io, userId, n);
  }
  return n;
}

export default { notify };
