import mongoose from "mongoose";
import Story from "../models/Story.js";
import User from "../models/User.js";

// Create story
export const createStory = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Story image is required",
      });
    }

    const story = await Story.create({
      user: req.user._id,
      image: `/uploads/${req.file.filename}`,
    });

    const populatedStory = await Story.findById(
      story._id
    ).populate(
      "user",
      "name username profileImage"
    );

    res.status(201).json({
      message: "Story uploaded successfully",
      story: populatedStory,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Get stories from current user and followed users
export const getStories = async (req, res) => {
  try {
    const currentUser = await User.findById(
      req.user._id
    ).select("following");

    if (!currentUser) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const userIds = [
      req.user._id,
      ...(currentUser.following || []),
    ];

    const stories = await Story.find({
      user: {
        $in: userIds,
      },
      expiresAt: {
        $gt: new Date(),
      },
    })
      .populate(
        "user",
        "name username profileImage"
      )
      .sort({
        createdAt: 1,
      });

    const groupedStories = [];

    stories.forEach((story) => {
      const userId =
        story.user?._id?.toString();

      if (!userId) {
        return;
      }

      const existingGroup =
        groupedStories.find(
          (group) =>
            group.user._id.toString() ===
            userId
        );

      if (existingGroup) {
        existingGroup.stories.push(story);
      } else {
        groupedStories.push({
          user: story.user,
          stories: [story],
        });
      }
    });

    res.status(200).json({
      stories: groupedStories,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Get one user's active stories
export const getUserStories = async (
  req,
  res
) => {
  try {
    const { userId } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(userId)
    ) {
      return res.status(400).json({
        message: "Invalid user ID",
      });
    }

    const stories = await Story.find({
      user: userId,
      expiresAt: {
        $gt: new Date(),
      },
    })
      .populate(
        "user",
        "name username profileImage"
      )
      .sort({
        createdAt: 1,
      });

    res.status(200).json({
      stories,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Mark story as viewed
export const viewStory = async (req, res) => {
  try {
    const { storyId } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(
        storyId
      )
    ) {
      return res.status(400).json({
        message: "Invalid story ID",
      });
    }

    const story = await Story.findById(
      storyId
    );

    if (!story) {
      return res.status(404).json({
        message: "Story not found",
      });
    }

    const alreadyViewed = story.viewers.some(
      (viewerId) =>
        viewerId.toString() ===
        req.user._id.toString()
    );

    if (!alreadyViewed) {
      story.viewers.push(req.user._id);
      await story.save();
    }

    res.status(200).json({
      message: "Story marked as viewed",
      viewersCount: story.viewers.length,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Delete own story
export const deleteStory = async (
  req,
  res
) => {
  try {
    const { storyId } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(
        storyId
      )
    ) {
      return res.status(400).json({
        message: "Invalid story ID",
      });
    }

    const story = await Story.findById(
      storyId
    );

    if (!story) {
      return res.status(404).json({
        message: "Story not found",
      });
    }

    if (
      story.user.toString() !==
      req.user._id.toString()
    ) {
      return res.status(403).json({
        message:
          "You can only delete your own story",
      });
    }

    await story.deleteOne();

    res.status(200).json({
      message: "Story deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};