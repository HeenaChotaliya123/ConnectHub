/**
 * Socket.io event handler
 * Manages: online presence, typing indicators, and room-based messaging
 */
export const initSocket = (io, app) => {
  // userId (string) -> socketId (string)
  const onlineUsers = new Map();
  app.set('onlineUsers', onlineUsers);

  io.on('connection', (socket) => {
    console.log(`⚡ New socket connection: ${socket.id}`);

    // ── User comes online ──────────────────────────────────────────────────
    socket.on('userOnline', (userId) => {
      onlineUsers.set(userId, socket.id);
      socket.userId = userId;

      // Broadcast presence to all connected clients
      io.emit('userStatusChange', { userId, isOnline: true });
      console.log(`✅ User online: ${userId}`);
    });

    // ── Join a conversation room ───────────────────────────────────────────
    socket.on('joinConversation', (conversationId) => {
      socket.join(conversationId);
    });

    socket.on('leaveConversation', (conversationId) => {
      socket.leave(conversationId);
    });

    // ── Typing indicators ─────────────────────────────────────────────────
    socket.on('typing', ({ conversationId, userId, username }) => {
      socket.to(conversationId).emit('userTyping', { userId, username });
    });

    socket.on('stopTyping', ({ conversationId, userId }) => {
      socket.to(conversationId).emit('userStopTyping', { userId });
    });

    // ── Message seen acknowledgement ──────────────────────────────────────
    socket.on('messageSeen', ({ conversationId, userId }) => {
      socket.to(conversationId).emit('messageSeen', { conversationId, userId });
    });

    // ── Disconnect ────────────────────────────────────────────────────────
    socket.on('disconnect', () => {
      if (socket.userId) {
        onlineUsers.delete(socket.userId);
        io.emit('userStatusChange', { userId: socket.userId, isOnline: false });
        console.log(`💤 User offline: ${socket.userId}`);
      }
      console.log(`🔌 Socket disconnected: ${socket.id}`);
    });
  });
};
