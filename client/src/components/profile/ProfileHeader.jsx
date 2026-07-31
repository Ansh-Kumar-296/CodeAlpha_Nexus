import {
  Camera,
  Share2,
  Sparkles,
  UserRoundPen,
} from "lucide-react";

const SERVER_URL =
  import.meta.env.VITE_SERVER_URL ||
  "http://localhost:5000";

function ProfileHeader({
  user,
  postCount = 0,
  onEdit,
}) {
  const handleShare = async () => {
    const profileUrl = window.location.href;

    try {
      if (navigator.share) {
        await navigator.share({
          title: `${user?.name}'s Nexus profile`,
          text: `View ${user?.name}'s profile on Nexus`,
          url: profileUrl,
        });

        return;
      }

      await navigator.clipboard.writeText(
        profileUrl
      );

      alert("Profile link copied");
    } catch (error) {
      console.error(
        "Unable to share profile:",
        error
      );
    }
  };

  return (
    <section className="instagram-profile-header">
      <div className="profile-cover">
        <div className="profile-cover-pattern" />

        <div className="profile-cover-brand">
          <Sparkles size={15} />
          <span>Nexus profile</span>
        </div>

        <div className="profile-cover-overlay" />
      </div>

      <div className="profile-header-content">
        <div className="profile-avatar-section">
          <div className="profile-avatar-ring">
            {user?.profileImage ? (
              <img
                className="profile-main-avatar"
                src={`${SERVER_URL}${user.profileImage}`}
                alt={user.name || "User"}
              />
            ) : (
              <div className="profile-main-placeholder">
                {user?.name
                  ?.charAt(0)
                  .toUpperCase() || "U"}
              </div>
            )}

            <button
              type="button"
              className="profile-avatar-camera"
              onClick={onEdit}
              aria-label="Edit profile photo"
            >
              <Camera size={18} />
            </button>
          </div>
        </div>

        <div className="profile-identity">
          <span className="profile-member-label">
            Nexus member
          </span>

          <h1>
            {user?.name || "Nexus User"}
          </h1>

          <p className="profile-handle">
            @{user?.username || "user"}
          </p>

          <p className="profile-description">
            {user?.bio ||
              "No bio added yet."}
          </p>
        </div>

        <div className="profile-stat-row">
          <div className="profile-stat-item">
            <strong>{postCount}</strong>
            <span>Posts</span>
          </div>

          <div className="profile-stat-item">
            <strong>
              {user?.followers?.length || 0}
            </strong>
            <span>Followers</span>
          </div>

          <div className="profile-stat-item">
            <strong>
              {user?.following?.length || 0}
            </strong>
            <span>Following</span>
          </div>
        </div>

        <div className="profile-header-actions">
          <button
            type="button"
            className="profile-edit-button"
            onClick={onEdit}
          >
            <UserRoundPen size={18} />
            Edit Profile
          </button>

          <button
            type="button"
            className="profile-share-button"
            onClick={handleShare}
          >
            <Share2 size={18} />
            Share Profile
          </button>
        </div>
      </div>
    </section>
  );
}

export default ProfileHeader;