import { verifySocketToken } from "../middleware/auth.js";
import User from "../models/User.js";
import Message from "../models/Message.js";
import Conversation from "../models/Conversation.js";

// userId -> Set of socket ids (a user can have multiple tabs/devices open)
const onlineUsers = new Map();

const addOnlineSocket = (userId, socketId) => {
  if (!onlineUsers.has(userId)) onlineUsers.set(userId, new Set());
  onlineUsers.get(userId).add(socketId);
};

const removeOnlineSocket = (userId, socketId) => {
  const set = onlineUsers.get(userId);
  if (!set) return;
  set.delete(socketId);
  if (set.size === 0) onlineUsers.delete(userId);
};

export const initSocket = (io) => {
  // Authenticate every socket connection using the same JWT used for REST
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error("Authentication error"));
      const decoded = verifySocketToken(token);
      socket.userId = decoded.id;
      next();
    } catch (err) {
      next(new Error("Authentication error"));
    }
  });

  io.on("connection", async (socket) => {
    const { userId } = socket;
    addOnlineSocket(userId, socket.id);
    socket.join(userId); // personal room, used to push events directly to a user

    await User.findByIdAndUpdate(userId, { status: "online" });
    io.emit("presence:update", { userId, status: "online" });

    // Join a specific conversation room to receive its messages/typing events
    socket.on("conversation:join", (conversationId) => {
      socket.join(conversationId);
    });

    socket.on("conversation:leave", (conversationId) => {
      socket.leave(conversationId);
    });

    // Send a message
    socket.on("message:send", async ({ conversationId, text }, callback) => {
      try {
        if (!text?.trim()) return;
        const message = await Message.create({
          conversation: conversationId,
          sender: userId,
          text: text.trim(),
          readBy: [userId],
        });
        await Conversation.findByIdAndUpdate(conversationId, {
          lastMessage: text.trim(),
          lastMessageAt: new Date(),
        });
        const populated = await message.populate("sender", "-password");

        io.to(conversationId).emit("message:new", populated);
        if (callback) callback({ ok: true, message: populated });
      } catch (err) {
        if (callback) callback({ ok: false, error: err.message });
      }
    });

    // Typing indicator
    socket.on("typing:start", ({ conversationId }) => {
      socket.to(conversationId).emit("typing:update", { userId, isTyping: true });
    });
    socket.on("typing:stop", ({ conversationId }) => {
      socket.to(conversationId).emit("typing:update", { userId, isTyping: false });
    });

    // Mark messages as read
    socket.on("message:read", async ({ conversationId }) => {
      await Message.updateMany(
        { conversation: conversationId, readBy: { $ne: userId } },
        { $addToSet: { readBy: userId } }
      );
      socket.to(conversationId).emit("message:read", { conversationId, userId });
    });

    socket.on("disconnect", async () => {
      removeOnlineSocket(userId, socket.id);
      if (!onlineUsers.has(userId)) {
        await User.findByIdAndUpdate(userId, { status: "offline", lastSeen: new Date() });
        io.emit("presence:update", { userId, status: "offline" });
      }
    });
  });
};
