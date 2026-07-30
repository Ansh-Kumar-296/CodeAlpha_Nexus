import mongoose from "mongoose";
import User from "../models/User.js";

// Get logged-in user's profile
export const getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json({
      user,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Get all users except the logged-in user
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({
      _id: { $ne: req.user._id },
    })
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      users,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Search users by name or username
export const searchUsers = async (req, res) => {
  try {
    const query = req.query.q?.trim() || "";

    const users = await User.find({
      _id: { $ne: req.user._id },
      $or: [
        {
          name: {
            $regex: query,
            $options: "i",
          },
        },
        {
          username: {
            $regex: query,
            $options: "i",
          },
        },
      ],
    })
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      users,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Get another user's profile
export const getUserProfile = async (req, res) => {
  try {
    const userId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        message: "Invalid user ID",
      });
    }

    const user = await User.findById(userId).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json({
      user,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Update logged-in user's profile
export const updateProfile = async (req, res) => {
  try {
    const { name, username, bio } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (username?.trim()) {
      const normalizedUsername = username.trim().toLowerCase();

      const usernameExists = await User.findOne({
        username: normalizedUsername,
        _id: { $ne: req.user._id },
      });

      if (usernameExists) {
        return res.status(400).json({
          message: "Username already exists",
        });
      }

      user.username = normalizedUsername;
    }

    if (name?.trim()) {
      user.name = name.trim();
    }

    if (bio !== undefined) {
      user.bio = bio.trim();
    }

    if (req.file) {
      user.profileImage = `/uploads/${req.file.filename}`;
    }

    await user.save();

    const updatedUser = await User.findById(user._id).select("-password");

    res.status(200).json({
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Follow another user
export const followUser = async (req, res) => {
  try {
    const currentUserId = req.user._id;
    const targetUserId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
      return res.status(400).json({
        message: "Invalid user ID",
      });
    }

    if (currentUserId.toString() === targetUserId) {
      return res.status(400).json({
        message: "You cannot follow yourself",
      });
    }

    const [currentUser, targetUser] = await Promise.all([
      User.findById(currentUserId),
      User.findById(targetUserId),
    ]);

    if (!currentUser) {
      return res.status(404).json({
        message: "Current user not found",
      });
    }

    if (!targetUser) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const alreadyFollowing = currentUser.following.some(
      (id) => id.toString() === targetUserId
    );

    if (alreadyFollowing) {
      return res.status(400).json({
        message: "You are already following this user",
      });
    }

    currentUser.following.push(targetUserId);
    targetUser.followers.push(currentUserId);

    await Promise.all([
      currentUser.save(),
      targetUser.save(),
    ]);

    res.status(200).json({
      message: `You are now following ${targetUser.username}`,
      following: currentUser.following,
      followers: targetUser.followers,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Unfollow another user
export const unfollowUser = async (req, res) => {
  try {
    const currentUserId = req.user._id;
    const targetUserId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
      return res.status(400).json({
        message: "Invalid user ID",
      });
    }

    if (currentUserId.toString() === targetUserId) {
      return res.status(400).json({
        message: "You cannot unfollow yourself",
      });
    }

    const [currentUser, targetUser] = await Promise.all([
      User.findById(currentUserId),
      User.findById(targetUserId),
    ]);

    if (!currentUser) {
      return res.status(404).json({
        message: "Current user not found",
      });
    }

    if (!targetUser) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const isFollowing = currentUser.following.some(
      (id) => id.toString() === targetUserId
    );

    if (!isFollowing) {
      return res.status(400).json({
        message: "You are not following this user",
      });
    }

    currentUser.following.pull(targetUserId);
    targetUser.followers.pull(currentUserId);

    await Promise.all([
      currentUser.save(),
      targetUser.save(),
    ]);

    res.status(200).json({
      message: `You unfollowed ${targetUser.username}`,
      following: currentUser.following,
      followers: targetUser.followers,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};