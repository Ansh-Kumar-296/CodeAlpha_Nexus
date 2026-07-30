import express from "express";

import {
  getMyProfile,
  getUserProfile,
  updateProfile,
  followUser,
  unfollowUser,
  getAllUsers,
  searchUsers,
} from "../controllers/userController.js";

import protect from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Get all users except logged-in user
router.get("/", protect, getAllUsers);

// Search users
router.get("/search", protect, searchUsers);

// Get logged-in user's profile
router.get("/profile", protect, getMyProfile);

// Update logged-in user's profile
router.put(
  "/profile",
  protect,
  upload.single("profileImage"),
  updateProfile
);

// Follow user
router.put("/:id/follow", protect, followUser);

// Unfollow user
router.put("/:id/unfollow", protect, unfollowUser);

// Get another user's profile
// Keep this dynamic route at the bottom
router.get("/:id", protect, getUserProfile);

export default router;