import { useEffect, useState } from "react";
import {
  useNavigate,
  useParams,
} from "react-router-dom";

import {
  Heart,
  MessageCircle,
  UserMinus,
  UserPlus,
} from "lucide-react";

import Navbar from "../components/Navbar";

import {
  followUser,
  getUserById,
  unfollowUser,
} from "../api/userApi";

import {
  getPostsByUser,
  likePost,
  unlikePost,
} from "../api/postApi";

import { useAuth } from "../context/AuthContext";

const SERVER_URL =
  import.meta.env.VITE_SERVER_URL ||
  "http://localhost:5000";

function UserProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [profile, setProfile] =
    useState(null);

  const [posts, setPosts] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [
    actionLoading,
    setActionLoading,
  ] = useState(false);

  const [
    workingPostId,
    setWorkingPostId,
  ] = useState("");

  const [error, setError] =
    useState("");

  const currentUserId =
    user?._id || user?.id;

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        profileData,
        postsData,
      ] = await Promise.all([
        getUserById(id),
        getPostsByUser(id),
      ]);

      setProfile(
        profileData.user ||
          profileData
      );

      setPosts(
        postsData.posts ||
          postsData
      );
    } catch (requestError) {
      setError(
        requestError.response?.data
          ?.message ||
          "Unable to load profile"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, [id]);

  const isFollowing =
    profile?.followers?.some(
      (follower) =>
        (
          follower?._id ||
          follower?.id ||
          follower
        )?.toString() ===
        currentUserId?.toString()
    );

  const isOwnProfile =
    profile?._id?.toString() ===
    currentUserId?.toString();

  const handleFollow =
    async () => {
      try {
        setActionLoading(true);

        if (isFollowing) {
          await unfollowUser(
            profile._id
          );
        } else {
          await followUser(
            profile._id
          );
        }

        await loadProfile();
      } catch (requestError) {
        alert(
          requestError.response
            ?.data?.message ||
            "Unable to update follow status"
        );
      } finally {
        setActionLoading(false);
      }
    };

  const handleMessage = () => {
    navigate("/messages", {
      state: {
        selectedUser: {
          _id: profile._id,
          name: profile.name,
          username:
            profile.username,
          profileImage:
            profile.profileImage ||
            "",
        },
      },
    });
  };

  const handleLike = async (
    post
  ) => {
    try {
      setWorkingPostId(
        post._id
      );

      const liked =
        post.likes?.some(
          (userId) =>
            (
              userId?._id ||
              userId?.id ||
              userId
            )?.toString() ===
            currentUserId?.toString()
        );

      if (liked) {
        await unlikePost(
          post._id
        );
      } else {
        await likePost(
          post._id
        );
      }

      const updatedPosts =
        await getPostsByUser(id);

      setPosts(
        updatedPosts.posts ||
          updatedPosts
      );
    } catch (requestError) {
      alert(
        requestError.response?.data
          ?.message ||
          "Unable to update like"
      );
    } finally {
      setWorkingPostId("");
    }
  };

  return (
    <>
      <Navbar />

      <main className="public-profile-page">
        {loading && (
          <div className="public-profile-message">
            Loading profile...
          </div>
        )}

        {error && (
          <div className="public-profile-error">
            {error}
          </div>
        )}

        {!loading &&
          !error &&
          profile && (
            <>
              <section className="public-profile-card">
                <div className="public-profile-avatar-wrapper">
                  {profile.profileImage ? (
                    <img
                      className="public-profile-avatar"
                      src={`${SERVER_URL}${profile.profileImage}`}
                      alt={
                        profile.name
                      }
                    />
                  ) : (
                    <div className="public-profile-placeholder">
                      {profile.name
                        ?.charAt(0)
                        .toUpperCase()}
                    </div>
                  )}
                </div>

                <h1>
                  {profile.name}
                </h1>

                <p className="public-profile-username">
                  @{profile.username}
                </p>

                <p className="public-profile-bio">
                  {profile.bio ||
                    "No bio added yet."}
                </p>

                <div className="public-profile-stats">
                  <div>
                    <strong>
                      {profile.followers
                        ?.length || 0}
                    </strong>

                    <span>
                      Followers
                    </span>
                  </div>

                  <div>
                    <strong>
                      {profile.following
                        ?.length || 0}
                    </strong>

                    <span>
                      Following
                    </span>
                  </div>

                  <div>
                    <strong>
                      {posts.length}
                    </strong>

                    <span>
                      Posts
                    </span>
                  </div>
                </div>

                {!isOwnProfile ? (
                  <div className="public-profile-actions">
                    <button
                      type="button"
                      className={
                        isFollowing
                          ? "public-profile-unfollow"
                          : "public-profile-follow"
                      }
                      onClick={
                        handleFollow
                      }
                      disabled={
                        actionLoading
                      }
                    >
                      {isFollowing ? (
                        <UserMinus
                          size={19}
                        />
                      ) : (
                        <UserPlus
                          size={19}
                        />
                      )}

                      {actionLoading
                        ? "Please wait..."
                        : isFollowing
                          ? "Unfollow"
                          : "Follow"}
                    </button>

                    <button
                      type="button"
                      className="public-profile-message-button"
                      onClick={
                        handleMessage
                      }
                    >
                      <MessageCircle
                        size={19}
                      />

                      Message
                    </button>
                  </div>
                ) : (
                  <p className="own-profile-label">
                    This is your
                    profile
                  </p>
                )}
              </section>

              <section className="profile-posts-section">
                <h2>
                  {profile.name}
                  &apos;s Posts
                </h2>

                {posts.length === 0 ? (
                  <div className="profile-posts-empty">
                    No posts created
                    yet.
                  </div>
                ) : (
                  <div className="profile-posts-list">
                    {posts.map(
                      (post) => {
                        const liked =
                          post.likes?.some(
                            (
                              userId
                            ) =>
                              (
                                userId?._id ||
                                userId?.id ||
                                userId
                              )?.toString() ===
                              currentUserId?.toString()
                          );

                        return (
                          <article
                            className="post-card"
                            key={
                              post._id
                            }
                          >
                            <div className="post-header">
                              <div className="post-user">
                                {profile.profileImage ? (
                                  <img
                                    className="post-avatar"
                                    src={`${SERVER_URL}${profile.profileImage}`}
                                    alt={
                                      profile.name
                                    }
                                  />
                                ) : (
                                  <div className="post-avatar-placeholder">
                                    {profile.name
                                      ?.charAt(
                                        0
                                      )
                                      .toUpperCase()}
                                  </div>
                                )}

                                <div>
                                  <h3>
                                    {
                                      profile.name
                                    }
                                  </h3>

                                  <p className="post-username">
                                    @
                                    {
                                      profile.username
                                    }
                                  </p>
                                </div>
                              </div>
                            </div>

                            {post.content && (
                              <p className="post-content">
                                {
                                  post.content
                                }
                              </p>
                            )}

                            {post.image && (
                              <img
                                className="post-image"
                                src={`${SERVER_URL}${post.image}`}
                                alt="Post"
                              />
                            )}

                            <div className="post-actions">
                              <button
                                type="button"
                                className={
                                  liked
                                    ? "like-button liked"
                                    : "like-button"
                                }
                                onClick={() =>
                                  handleLike(
                                    post
                                  )
                                }
                                disabled={
                                  workingPostId ===
                                  post._id
                                }
                              >
                                <Heart
                                  size={
                                    20
                                  }
                                  fill={
                                    liked
                                      ? "currentColor"
                                      : "none"
                                  }
                                />

                                {post
                                  .likes
                                  ?.length ||
                                  0}
                              </button>
                            </div>
                          </article>
                        );
                      }
                    )}
                  </div>
                )}
              </section>
            </>
          )}
      </main>
    </>
  );
}

export default UserProfile;