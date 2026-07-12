import express from "express";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// @route  GET /api/conversations
// All conversations the logged-in user is part of, newest first
router.get("/", protect, async (req, res) => {
  try {
    const conversations = await Conversation.find({ participants: req.user._id })
      .populate("participants", "-password")
      .sort({ lastMessageAt: -1 });
    res.json(conversations);
  } catch (err) {
    res.status(500).json({ message: "Could not fetch conversations", error: err.message });
  }
});

// @route  POST /api/conversations   { recipientId }
// Finds an existing 1:1 conversation or creates a new one
router.post("/", protect, async (req, res) => {
  try {
    const { recipientId } = req.body;
    if (!recipientId) return res.status(400).json({ message: "recipientId is required" });

    let conversation = await Conversation.findOne({
      participants: { $all: [req.user._id, recipientId], $size: 2 },
    }).populate("participants", "-password");

    if (!conversation) {
      conversation = await Conversation.create({ participants: [req.user._id, recipientId] });
      conversation = await conversation.populate("participants", "-password");
    }

    res.status(201).json(conversation);
  } catch (err) {
    res.status(500).json({ message: "Could not start conversation", error: err.message });
  }
});

// @route  GET /api/conversations/:id/messages
router.get("/:id/messages", protect, async (req, res) => {
  try {
    const messages = await Message.find({ conversation: req.params.id })
      .populate("sender", "-password")
      .sort({ createdAt: 1 });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: "Could not fetch messages", error: err.message });
  }
});

export default router;
