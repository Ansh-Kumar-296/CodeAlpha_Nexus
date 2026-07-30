import express from "express";

import {
  getConversations,
  getMessages,
  markMessagesSeen,
  sendMessage,
} from "../controllers/messageController.js";

import protect from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.get(
  "/conversations",
  protect,
  getConversations
);

router.get(
  "/:userId",
  protect,
  getMessages
);

router.post(
  "/:receiverId",
  protect,
  upload.single("image"),
  sendMessage
);

router.put(
  "/seen/:senderId",
  protect,
  markMessagesSeen
);

export default router;