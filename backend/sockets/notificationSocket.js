// Simple socket helper for emitting notifications. Integrate with your socket server in server.js

export function setupNotificationSocket(io) {
  io.on("connection", (socket) => {
    // Expect client to join a room with their userId
    socket.on("join", (userId) => {
      if (userId) socket.join(`user_${userId}`);
    });
  });
}

export function emitNotification(io, userId, payload) {
  io.to(`user_${userId}`).emit("notification", payload);
}

export default { setupNotificationSocket, emitNotification };
