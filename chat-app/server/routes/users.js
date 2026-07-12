import express from "express";
import User from "../models/User.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// @route  GET /api/users?search=abc
// Returns every user except the caller, optionally filtered by username
router.get("/", protect, async (req, res) => {
  try {
    const { search } = req.query;
    const filter = { _id: { $ne: req.user._id } };
    if (search) {
      filter.username = { $regex: search, $options: "i" };
    }
    const users = await User.find(filter).select("-password").sort({ username: 1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Could not fetch users", error: err.message });
  }
});

export default router;
