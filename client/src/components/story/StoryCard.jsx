import React from "react";

const SERVER_URL =
  import.meta.env.VITE_SERVER_URL ||
  "http://localhost:5000";
const StoryCard = ({
  group,
  currentUserId,
  onOpen,
}) => {
  const storyUser = group?.user;
  const stories = group?.stories || [];

  if (!storyUser || stories.length === 0) {
    return null;
  }

  const hasUnseenStory = stories.some((story) => {
    const viewers = story?.viewers || [];

    return !viewers.some((viewer) => {
      const viewerId = viewer?._id || viewer;

      return (
        viewerId?.toString() ===
        currentUserId?.toString()
      );
    });
  });

  const profileImage = storyUser.profileImage
  ? `${SERVER_URL}${storyUser.profileImage}`
  : "";

  const displayName =
    storyUser.username ||
    storyUser.name ||
    "User";

  const firstLetter =
    displayName.charAt(0).toUpperCase();

  return (
    <button
      type="button"
      className="story-card"
      onClick={() => onOpen(group)}
      aria-label={`Open ${displayName}'s story`}
    >
      <div
        className={`story-avatar-ring ${
          hasUnseenStory
            ? "story-unseen"
            : "story-seen"
        }`}
      >
        <div className="story-avatar-inner">
          {profileImage ? (
            <img
              src={profileImage}
              alt={displayName}
              className="story-avatar-image"
            />
          ) : (
            <div className="story-avatar-placeholder">
              {firstLetter}
            </div>
          )}
        </div>
      </div>

      <span className="story-card-username">
        {displayName}
      </span>
    </button>
  );
};

export default StoryCard;