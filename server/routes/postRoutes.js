import express from "express";

import {
  createPost,
  getPosts,
  getPost,
  getPostsByUser,
  deletePost,
  likePost,
  unlikePost,
} from "../controllers/postController.js";

import protect from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.get("/", protect, getPosts);

router.get(
  "/user/:userId",
  protect,
  getPostsByUser
);

router.get("/:id", protect, getPost);

router.post(
  "/",
  protect,
  upload.single("image"),
  createPost
);

router.delete("/:id", protect, deletePost);
router.put("/:id/like", protect, likePost);
router.put("/:id/unlike", protect, unlikePost);

export default router;