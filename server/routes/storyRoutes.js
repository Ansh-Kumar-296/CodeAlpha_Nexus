import express from "express";

import {
  createStory,
  getStories,
  getUserStories,
  viewStory,
  deleteStory,
} from "../controllers/storyController.js";

import protect from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Get all active stories (current user + following)
router.get("/", protect, getStories);

// Get stories of a specific user
router.get("/user/:userId", protect, getUserStories);

// Upload a new story
router.post(
  "/",
  protect,
  upload.single("image"),
  createStory
);

// Mark story as viewed
router.put(
  "/view/:storyId",
  protect,
  viewStory
);

// Delete own story
router.delete(
  "/:storyId",
  protect,
  deleteStory
);

export default router;