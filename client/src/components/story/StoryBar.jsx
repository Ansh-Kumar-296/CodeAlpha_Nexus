import {
  useEffect,
  useState,
} from "react";

import {
  LoaderCircle,
  Plus,
} from "lucide-react";

import {
  getStories,
} from "../../api/storyApi";

import {
  useAuth,
} from "../../context/AuthContext";

import StoryCard from "./StoryCard";
import AddStoryModal from "./AddStoryModal";
import StoryViewer from "./StoryViewer";

import "./story.css";

const SERVER_URL =
  import.meta.env.VITE_SERVER_URL ||
  "http://localhost:5000";

const StoryBar = () => {
  const { user } = useAuth();

  const [storyGroups, setStoryGroups] =
    useState([]);

  const [
    selectedGroupIndex,
    setSelectedGroupIndex,
  ] = useState(null);

  const [
    isAddStoryOpen,
    setIsAddStoryOpen,
  ] = useState(false);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const currentUserId =
    user?._id || user?.id;

  const loadStories = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getStories();

      setStoryGroups(
        Array.isArray(data)
          ? data
          : data?.stories || []
      );
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to load stories."
      );

      setStoryGroups([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStories();
  }, []);

  const getGroupUserId = (group) => {
    return (
      group?.user?._id ||
      group?.user?.id
    );
  };

  const handleOpenStory = (group) => {
    const targetUserId =
      getGroupUserId(group);

    const index =
      storyGroups.findIndex(
        (item) =>
          getGroupUserId(
            item
          )?.toString() ===
          targetUserId?.toString()
      );

    if (index !== -1) {
      setSelectedGroupIndex(index);
    }
  };

  const handleOpenOwnStory = () => {
    const ownGroupIndex =
      storyGroups.findIndex(
        (group) =>
          getGroupUserId(
            group
          )?.toString() ===
          currentUserId?.toString()
      );

    if (ownGroupIndex !== -1) {
      setSelectedGroupIndex(
        ownGroupIndex
      );
      return;
    }

    setIsAddStoryOpen(true);
  };

  const handleStoryUploaded =
    async () => {
      setIsAddStoryOpen(false);
      await loadStories();
    };

  const handleStoriesUpdated = (
    updatedGroups
  ) => {
    setStoryGroups(updatedGroups);

    if (
      !updatedGroups.length
    ) {
      setSelectedGroupIndex(null);
      return;
    }

    if (
      selectedGroupIndex !== null &&
      selectedGroupIndex >=
        updatedGroups.length
    ) {
      setSelectedGroupIndex(
        updatedGroups.length - 1
      );
    }
  };

  const currentUserGroup =
    storyGroups.find(
      (group) =>
        getGroupUserId(
          group
        )?.toString() ===
        currentUserId?.toString()
    );

  const otherStoryGroups =
    storyGroups.filter(
      (group) =>
        getGroupUserId(
          group
        )?.toString() !==
        currentUserId?.toString()
    );

  const currentUserHasStory =
    Boolean(
      currentUserGroup?.stories?.length
    );

  const currentUserProfileImage =
  user?.profileImage
    ? `${SERVER_URL}${user.profileImage}`
    : "";

  const currentUserName =
    user?.username ||
    user?.name ||
    "Your story";

  return (
    <>
      <section
        className="story-bar"
        aria-label="Stories"
      >
        <div className="story-bar-header">
          <div>
            <span>Community updates</span>
            <h2>Stories</h2>
          </div>

          <button
            type="button"
            className="story-bar-add-button"
            onClick={() =>
              setIsAddStoryOpen(true)
            }
          >
            <Plus size={17} />
            Add story
          </button>
        </div>

        <div className="story-bar-scroll">
          <div className="add-story-card-wrapper">
            <button
              type="button"
              className="add-story-card"
              onClick={
                handleOpenOwnStory
              }
              aria-label={
                currentUserHasStory
                  ? "Open your story"
                  : "Add your story"
              }
            >
              <div
                className={
                  currentUserHasStory
                    ? "add-story-avatar-wrapper has-story"
                    : "add-story-avatar-wrapper"
                }
              >
                {currentUserProfileImage ? (
                  <img
                    src={
                      currentUserProfileImage
                    }
                    alt={currentUserName}
                    className="add-story-avatar"
                  />
                ) : (
                  <div className="add-story-placeholder">
                    {currentUserName
                      .charAt(0)
                      .toUpperCase()}
                  </div>
                )}
              </div>

              <span className="add-story-label">
                Your story
              </span>
            </button>

            <button
              type="button"
              className="add-story-icon"
              onClick={() =>
                setIsAddStoryOpen(true)
              }
              aria-label="Add another story"
            >
              <Plus size={16} />
            </button>
          </div>

          {loading ? (
            <div className="story-bar-loading">
              <LoaderCircle
                size={20}
                className="story-loader"
              />

              <span>
                Loading stories
              </span>
            </div>
          ) : error ? (
            <div className="story-bar-error">
              <span>{error}</span>

              <button
                type="button"
                onClick={loadStories}
              >
                Retry
              </button>
            </div>
          ) : otherStoryGroups.length >
            0 ? (
            otherStoryGroups.map(
              (group) => (
                <StoryCard
                  key={
                    getGroupUserId(
                      group
                    )
                  }
                  group={group}
                  currentUserId={
                    currentUserId
                  }
                  onOpen={
                    handleOpenStory
                  }
                />
              )
            )
          ) : !currentUserHasStory ? (
            <div className="story-bar-empty">
              No stories yet
            </div>
          ) : null}
        </div>
      </section>

      <AddStoryModal
        open={isAddStoryOpen}
        onClose={() =>
          setIsAddStoryOpen(false)
        }
        onStoryUploaded={
          handleStoryUploaded
        }
      />

      <StoryViewer
        open={
          selectedGroupIndex !==
          null
        }
        groups={storyGroups}
        initialGroupIndex={
          selectedGroupIndex ?? 0
        }
        currentUserId={
          currentUserId
        }
        onClose={() =>
          setSelectedGroupIndex(null)
        }
        onStoriesUpdated={
          handleStoriesUpdated
        }
      />
    </>
  );
};

export default StoryBar;