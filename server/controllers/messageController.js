import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import User from "../models/User.js";

export const sendMessage = async (req, res) => {
  try {
    const receiverId = req.params.receiverId;
    const senderId = req.user._id;

    const receiver = await User.findById(receiverId);

    if (!receiver) {
      return res.status(404).json({
        message: "Receiver not found",
      });
    }

    const text = req.body.text?.trim() || "";
    const image = req.file
      ? `/uploads/${req.file.filename}`
      : "";

    if (!text && !image) {
      return res.status(400).json({
        message: "Message text or image is required",
      });
    }

    let conversation = await Conversation.findOne({
      participants: {
        $all: [senderId, receiverId],
      },
    });

    if (!conversation) {
      conversation = await Conversation.create({
        participants: [senderId, receiverId],
      });
    }

    const message = await Message.create({
      conversation: conversation._id,
      sender: senderId,
      receiver: receiverId,
      text,
      image,
    });

    conversation.lastMessage = message._id;
    await conversation.save();

    const populatedMessage = await Message.findById(
      message._id
    )
      .populate(
        "sender",
        "name username profileImage"
      )
      .populate(
        "receiver",
        "name username profileImage"
      );

    const io = req.app.get("io");

    if (io) {
      io.to(receiverId.toString()).emit(
        "receiveMessage",
        populatedMessage
      );

      io.to(senderId.toString()).emit(
        "messageSent",
        populatedMessage
      );
    }

    res.status(201).json({
      message: "Message sent successfully",
      data: populatedMessage,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getMessages = async (req, res) => {
  try {
    const otherUserId = req.params.userId;
    const currentUserId = req.user._id;

    const conversation = await Conversation.findOne({
      participants: {
        $all: [currentUserId, otherUserId],
      },
    });

    if (!conversation) {
      return res.status(200).json([]);
    }

    const messages = await Message.find({
      conversation: conversation._id,
    })
      .populate(
        "sender",
        "name username profileImage"
      )
      .populate(
        "receiver",
        "name username profileImage"
      )
      .sort({ createdAt: 1 });

    res.status(200).json(messages);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getConversations = async (
  req,
  res
) => {
  try {
    const conversations =
      await Conversation.find({
        participants: req.user._id,
      })
        .populate({
          path: "participants",
          select:
            "name username profileImage",
        })
        .populate({
          path: "lastMessage",
          populate: [
            {
              path: "sender",
              select:
                "name username profileImage",
            },
            {
              path: "receiver",
              select:
                "name username profileImage",
            },
          ],
        })
        .sort({ updatedAt: -1 });

    const result = conversations.map(
      (conversation) => {
        const otherUser =
          conversation.participants.find(
            (participant) =>
              participant._id.toString() !==
              req.user._id.toString()
          );

        return {
          _id: conversation._id,
          otherUser,
          lastMessage:
            conversation.lastMessage,
          updatedAt:
            conversation.updatedAt,
        };
      }
    );

    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const markMessagesSeen = async (
  req,
  res
) => {
  try {
    const senderId = req.params.senderId;
    const receiverId = req.user._id;

    const conversation = await Conversation.findOne({
      participants: {
        $all: [senderId, receiverId],
      },
    });

    if (!conversation) {
      return res.status(200).json({
        message: "No conversation found",
      });
    }

    await Message.updateMany(
      {
        conversation: conversation._id,
        sender: senderId,
        receiver: receiverId,
        status: {
          $ne: "seen",
        },
      },
      {
        status: "seen",
        seenAt: new Date(),
      }
    );

    const io = req.app.get("io");

    if (io) {
      io.to(senderId.toString()).emit(
        "messagesSeen",
        {
          seenBy: receiverId,
          conversationId:
            conversation._id,
        }
      );
    }

    res.status(200).json({
      message: "Messages marked as seen",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};