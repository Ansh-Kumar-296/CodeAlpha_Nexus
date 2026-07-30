import {
  useEffect,
  useState,
} from "react";

import {
  LoaderCircle,
  Plus,
  RefreshCw,
  Sparkles,
} from "lucide-react";

import Navbar from "../components/Navbar";
import CreatePost from "../components/CreatePost";
import PostCard from "../components/PostCard";
import StoryBar from "../components/story/StoryBar";

import { getPosts } from "../api/postApi";

function Home() {
  const [posts, setPosts] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] =
    useState("");

  const [
    showCreatePost,
    setShowCreatePost,
  ] = useState(false);

  const loadPosts = async (
    showRefreshState = false
  ) => {
    try {
      setError("");

      if (showRefreshState) {
        setRefreshing(true);
      }

      const data = await getPosts();

      setPosts(data.posts || data);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to load posts"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  useEffect(() => {
    if (!showCreatePost) {
      return;
    }

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setShowCreatePost(false);
      }
    };

    document.addEventListener(
      "keydown",
      handleEscape
    );

    document.body.style.overflow =
      "hidden";

    return () => {
      document.removeEventListener(
        "keydown",
        handleEscape
      );

      document.body.style.overflow =
        "";
    };
  }, [showCreatePost]);

  const handlePostCreated = async () => {
    await loadPosts();
    setShowCreatePost(false);
  };

  return (
    <>
      <Navbar />

      <main className="nexus-feed-page">
        <section className="feed-top-section">
          <div className="feed-heading">
            <div>
              <span className="feed-eyebrow">
                <Sparkles size={15} />
                Your Nexus
              </span>

              <h1>Latest moments</h1>

              <p>
                Discover stories and updates
                from your community.
              </p>
            </div>

            <button
              type="button"
              className="feed-refresh-button"
              onClick={() =>
                loadPosts(true)
              }
              disabled={refreshing}
            >
              <RefreshCw
                size={18}
                className={
                  refreshing ? "spin" : ""
                }
              />

              <span>
                {refreshing
                  ? "Refreshing"
                  : "Refresh"}
              </span>
            </button>
          </div>

          <StoryBar />
        </section>

        <section className="feed-content-column">
          {showCreatePost && (
            <div
              className="create-post-modal-backdrop"
              onMouseDown={(event) => {
                if (
                  event.target ===
                  event.currentTarget
                ) {
                  setShowCreatePost(false);
                }
              }}
            >
              <div
                className="create-post-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="create-post-title"
              >
                <div className="create-post-modal-header">
                  <div>
                    <span>
                      Share with Nexus
                    </span>

                    <h2 id="create-post-title">
                      Create a post
                    </h2>
                  </div>

                  <button
                    type="button"
                    className="create-post-modal-close"
                    onClick={() =>
                      setShowCreatePost(false)
                    }
                    aria-label="Close create post"
                  >
                    ×
                  </button>
                </div>

                <CreatePost
                  onPostCreated={
                    handlePostCreated
                  }
                />
              </div>
            </div>
          )}

          {loading && (
            <div className="nexus-feed-state">
              <LoaderCircle
                size={30}
                className="spin"
              />

              <h2>Loading your feed</h2>

              <p>
                Gathering the latest moments
                from your Nexus.
              </p>
            </div>
          )}

          {error && !loading && (
            <div className="nexus-feed-state error-state">
              <h2>
                Feed could not be loaded
              </h2>

              <p>{error}</p>

              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  loadPosts();
                }}
              >
                Try again
              </button>
            </div>
          )}

          {!loading &&
            !error &&
            posts.length === 0 && (
              <div className="nexus-feed-state empty-state">
                <div className="empty-feed-icon">
                  <Plus size={30} />
                </div>

                <span>
                  Start the conversation
                </span>

                <h2>
                  Your Nexus is waiting
                </h2>

                <p>
                  Create the first post and
                  share something with your
                  community.
                </p>

                <button
                  type="button"
                  onClick={() =>
                    setShowCreatePost(true)
                  }
                >
                  <Plus size={18} />
                  Create first post
                </button>
              </div>
            )}

          {!loading &&
            !error &&
            posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onPostUpdated={loadPosts}
              />
            ))}
        </section>
      </main>

      {!showCreatePost && (
        <button
          type="button"
          className="floating-create-post"
          onClick={() =>
            setShowCreatePost(true)
          }
          aria-label="Create post"
        >
          <Plus size={28} />
          <span>Create</span>
        </button>
      )}
    </>
  );
}

export default Home;