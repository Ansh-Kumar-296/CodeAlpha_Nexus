import {
  useEffect,
  useState,
} from "react";

import {
  LoaderCircle,
  Search,
  UserMinus,
  UserPlus,
  UsersRound,
} from "lucide-react";

import { Link } from "react-router-dom";

import Navbar from "../components/Navbar";

import {
  followUser,
  getAllUsers,
  searchUsers,
  unfollowUser,
} from "../api/userApi";

import { useAuth } from "../context/AuthContext";

const SERVER_URL =
  import.meta.env.VITE_SERVER_URL ||
  "http://localhost:5000";

function Explore() {
  const { user } = useAuth();

  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] =
    useState(true);
  const [actionUserId, setActionUserId] =
    useState("");
  const [error, setError] = useState("");

  const currentUserId =
    user?._id || user?.id;

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const cleanedQuery =
        query.trim();

      const data = cleanedQuery
        ? await searchUsers(cleanedQuery)
        : await getAllUsers();

      setUsers(
        Array.isArray(data)
          ? data
          : data.users || []
      );
    } catch (requestError) {
      setError(
        requestError.response?.data
          ?.message ||
          "Unable to load users"
      );

      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadUsers();
    }, 400);

    return () => clearTimeout(timer);
  }, [query]);

  const handleFollow = async (
    targetUser
  ) => {
    const targetUserId =
      targetUser._id ||
      targetUser.id;

    if (!targetUserId) {
      return;
    }

    try {
      setActionUserId(targetUserId);

      const isFollowing =
        targetUser.followers?.some(
          (follower) => {
            const followerId =
              follower?._id ||
              follower?.id ||
              follower;

            return (
              followerId?.toString() ===
              currentUserId?.toString()
            );
          }
        );

      if (isFollowing) {
        await unfollowUser(
          targetUserId
        );
      } else {
        await followUser(
          targetUserId
        );
      }

      await loadUsers();
    } catch (requestError) {
      alert(
        requestError.response?.data
          ?.message ||
          "Unable to update follow status"
      );
    } finally {
      setActionUserId("");
    }
  };

  return (
    <>
      <Navbar />

      <main className="nexus-explore-page">
        <section className="nexus-explore-hero">
          <div className="nexus-explore-heading">
            <span className="nexus-explore-badge">
              <UsersRound size={15} />
              Nexus Community
            </span>

            <h1>Discover People</h1>

            <p>
              Connect with creators,
              developers, designers, and
              new friends across Nexus.
            </p>
          </div>

          <div className="nexus-explore-search-wrapper">
            <div className="nexus-explore-search">
              <Search size={20} />

              <input
                type="text"
                placeholder="Search by name or username..."
                value={query}
                onChange={(event) =>
                  setQuery(
                    event.target.value
                  )
                }
                aria-label="Search users"
              />

              {loading &&
                query.trim() && (
                  <LoaderCircle
                    size={18}
                    className="spin"
                  />
                )}
            </div>
          </div>
        </section>

        {error && (
          <div
            className="nexus-explore-error"
            role="alert"
          >
            <h2>
              Unable to load people
            </h2>

            <p>{error}</p>

            <button
              type="button"
              onClick={loadUsers}
            >
              Try again
            </button>
          </div>
        )}

        {loading && !error && (
          <section className="nexus-user-grid">
            {Array.from({
              length: 8,
            }).map((_, index) => (
              <article
                className="nexus-user-card nexus-user-skeleton"
                key={index}
              >
                <div className="skeleton-avatar" />

                <div className="skeleton-line skeleton-name" />
                <div className="skeleton-line skeleton-username" />
                <div className="skeleton-line skeleton-bio" />
                <div className="skeleton-line skeleton-bio short" />

                <div className="skeleton-stats">
                  <div />
                  <div />
                </div>

                <div className="skeleton-button" />
              </article>
            ))}
          </section>
        )}

        {!loading &&
          !error &&
          users.length === 0 && (
            <section className="nexus-explore-empty">
              <div className="nexus-explore-empty-icon">
                <Search size={29} />
              </div>

              <span>No results</span>

              <h2>
                Nothing matched your
                search
              </h2>

              <p>
                Try searching with a
                different name or
                username.
              </p>

              {query && (
                <button
                  type="button"
                  onClick={() =>
                    setQuery("")
                  }
                >
                  Clear search
                </button>
              )}
            </section>
          )}

        {!loading &&
          !error &&
          users.length > 0 && (
            <section className="nexus-user-grid">
              {users.map(
                (profile, index) => {
                  const profileId =
                    profile._id ||
                    profile.id;

                  const isFollowing =
                    profile.followers?.some(
                      (follower) => {
                        const followerId =
                          follower?._id ||
                          follower?.id ||
                          follower;

                        return (
                          followerId?.toString() ===
                          currentUserId?.toString()
                        );
                      }
                    );

                  const isWorking =
                    actionUserId ===
                    profileId;

                  const isOwnProfile =
                    profileId?.toString() ===
                    currentUserId?.toString();

                  const profileImageUrl =
                    profile.profileImage
                      ? `${SERVER_URL}${profile.profileImage}`
                      : "";

                  return (
                    <article
                      className="nexus-user-card"
                      key={profileId}
                      style={{
                        "--card-index":
                          index,
                      }}
                    >
                      <Link
                        to={`/users/${profileId}`}
                        className="nexus-user-profile-link"
                      >
                        <div className="nexus-user-avatar-ring">
                          {profileImageUrl ? (
                            <img
                              className="nexus-user-avatar"
                              src={
                                profileImageUrl
                              }
                              alt={
                                profile.name ||
                                "Nexus user"
                              }
                              loading="lazy"
                            />
                          ) : (
                            <div className="nexus-user-avatar-placeholder">
                              {profile.name
                                ?.charAt(0)
                                .toUpperCase() ||
                                "U"}
                            </div>
                          )}

                          <span className="nexus-user-online-dot" />
                        </div>

                        <div className="nexus-user-name-row">
                          <h2>
                            {profile.name ||
                              "Nexus User"}
                          </h2>

                          {profile.verified && (
                            <span
                              className="nexus-verified-badge"
                              title="Verified user"
                            >
                              ✓
                            </span>
                          )}
                        </div>

                        <p className="nexus-user-username">
                          @
                          {profile.username ||
                            "user"}
                        </p>
                      </Link>

                      <p className="nexus-user-bio">
                        {profile.bio ||
                          "Exploring the Nexus community."}
                      </p>

                      <div className="nexus-user-stats">
                        <div>
                          <strong>
                            {profile
                              .followers
                              ?.length || 0}
                          </strong>

                          <span>
                            Followers
                          </span>
                        </div>

                        <div>
                          <strong>
                            {profile
                              .following
                              ?.length || 0}
                          </strong>

                          <span>
                            Following
                          </span>
                        </div>
                      </div>

                      {!isOwnProfile ? (
                        <button
                          type="button"
                          className={
                            isFollowing
                              ? "nexus-user-action-button following"
                              : "nexus-user-action-button follow"
                          }
                          onClick={() =>
                            handleFollow(
                              profile
                            )
                          }
                          disabled={
                            isWorking
                          }
                        >
                          {isWorking ? (
                            <LoaderCircle
                              size={18}
                              className="spin"
                            />
                          ) : isFollowing ? (
                            <UserMinus
                              size={18}
                            />
                          ) : (
                            <UserPlus
                              size={18}
                            />
                          )}

                          <span>
                            {isWorking
                              ? "Updating..."
                              : isFollowing
                                ? "Following"
                                : "Follow"}
                          </span>
                        </button>
                      ) : (
                        <Link
                          to="/profile"
                          className="nexus-own-profile-button"
                        >
                          View Your Profile
                        </Link>
                      )}
                    </article>
                  );
                }
              )}
            </section>
          )}
      </main>
    </>
  );
}

export default Explore;