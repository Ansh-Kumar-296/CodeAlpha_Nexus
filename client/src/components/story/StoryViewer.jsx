import {
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  Trash2,
  X,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  deleteStory,
  viewStory,
} from "../../api/storyApi";

const SERVER_URL =
  import.meta.env.VITE_SERVER_URL ||
  "http://localhost:5000";
const STORY_DURATION = 5000;

const StoryViewer = ({
  open,
  groups = [],
  initialGroupIndex = 0,
  currentUserId,
  onClose,
  onStoriesUpdated,
}) => {
  const timerRef = useRef(null);

  const [groupIndex, setGroupIndex] =
    useState(initialGroupIndex);

  const [storyIndex, setStoryIndex] =
    useState(0);

  const [progress, setProgress] =
    useState(0);

  const [paused, setPaused] =
    useState(false);

  const [deleting, setDeleting] =
    useState(false);

  const [error, setError] =
    useState("");

  const activeGroup = groups[groupIndex];

  const activeStories =
    activeGroup?.stories || [];

  const activeStory =
    activeStories[storyIndex];

  const storyUser = activeGroup?.user;

  const isOwner =
    storyUser?._id?.toString() ===
    currentUserId?.toString();

 const storyImage = activeStory?.image
  ? `${SERVER_URL}${activeStory.image}`
  : "";

const profileImage = storyUser?.profileImage
  ? `${SERVER_URL}${storyUser.profileImage}`
  : "";

  const displayName =
    storyUser?.username ||
    storyUser?.name ||
    "User";

  const viewedStoryIds = useMemo(() => {
    return activeStories.map(
      (story) => story._id
    );
  }, [activeStories]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const safeGroupIndex = Math.min(
      Math.max(initialGroupIndex, 0),
      Math.max(groups.length - 1, 0)
    );

    setGroupIndex(safeGroupIndex);
    setStoryIndex(0);
    setProgress(0);
    setPaused(false);
    setError("");
  }, [
    open,
    initialGroupIndex,
    groups.length,
  ]);

  const markCurrentStoryViewed =
    useCallback(async () => {
      if (!activeStory?._id) {
        return;
      }

      try {
        await viewStory(activeStory._id);

        const updatedGroups = groups.map(
          (group, currentGroupIndex) => {
            if (
              currentGroupIndex !==
              groupIndex
            ) {
              return group;
            }

            return {
              ...group,
              stories: group.stories.map(
                (story, currentStoryIndex) => {
                  if (
                    currentStoryIndex !==
                    storyIndex
                  ) {
                    return story;
                  }

                  const viewers =
                    story.viewers || [];

                  const alreadyViewed =
                    viewers.some(
                      (viewer) => {
                        const viewerId =
                          viewer?._id ||
                          viewer;

                        return (
                          viewerId?.toString() ===
                          currentUserId?.toString()
                        );
                      }
                    );

                  if (alreadyViewed) {
                    return story;
                  }

                  return {
                    ...story,
                    viewers: [
                      ...viewers,
                      currentUserId,
                    ],
                  };
                }
              ),
            };
          }
        );

        onStoriesUpdated?.(
          updatedGroups
        );
      } catch (viewError) {
        console.error(
          "Failed to mark story viewed:",
          viewError.response?.data
            ?.message ||
            viewError.message
        );
      }
    }, [
      activeStory,
      currentUserId,
      groupIndex,
      groups,
      onStoriesUpdated,
      storyIndex,
    ]);

  useEffect(() => {
    if (!open || !activeStory?._id) {
      return;
    }

    markCurrentStoryViewed();
  }, [
    open,
    activeStory?._id,
    markCurrentStoryViewed,
  ]);

  const goToNextStory =
    useCallback(() => {
      setProgress(0);
      setError("");

      if (
        storyIndex <
        activeStories.length - 1
      ) {
        setStoryIndex(
          (previous) => previous + 1
        );
        return;
      }

      if (
        groupIndex <
        groups.length - 1
      ) {
        setGroupIndex(
          (previous) => previous + 1
        );
        setStoryIndex(0);
        return;
      }

      onClose();
    }, [
      activeStories.length,
      groupIndex,
      groups.length,
      onClose,
      storyIndex,
    ]);

  const goToPreviousStory =
    useCallback(() => {
      setProgress(0);
      setError("");

      if (storyIndex > 0) {
        setStoryIndex(
          (previous) => previous - 1
        );
        return;
      }

      if (groupIndex > 0) {
        const previousGroupIndex =
          groupIndex - 1;

        const previousStories =
          groups[previousGroupIndex]
            ?.stories || [];

        setGroupIndex(
          previousGroupIndex
        );

        setStoryIndex(
          Math.max(
            previousStories.length - 1,
            0
          )
        );
      }
    }, [
      groupIndex,
      groups,
      storyIndex,
    ]);

  useEffect(() => {
    if (
      !open ||
      paused ||
      !activeStory
    ) {
      return;
    }

    const startedAt =
      Date.now() -
      (progress / 100) *
        STORY_DURATION;

    timerRef.current =
      window.setInterval(() => {
        const elapsed =
          Date.now() - startedAt;

        const nextProgress = Math.min(
          (elapsed / STORY_DURATION) *
            100,
          100
        );

        setProgress(nextProgress);

        if (nextProgress >= 100) {
          window.clearInterval(
            timerRef.current
          );

          goToNextStory();
        }
      }, 50);

    return () => {
      window.clearInterval(
        timerRef.current
      );
    };
  }, [
    activeStory,
    goToNextStory,
    open,
    paused,
  ]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const handleKeyDown = (
      event
    ) => {
      if (event.key === "Escape") {
        onClose();
      }

      if (
        event.key === "ArrowRight"
      ) {
        goToNextStory();
      }

      if (
        event.key === "ArrowLeft"
      ) {
        goToPreviousStory();
      }

      if (event.key === " ") {
        event.preventDefault();
        setPaused(
          (previous) => !previous
        );
      }
    };

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [
    goToNextStory,
    goToPreviousStory,
    onClose,
    open,
  ]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const originalOverflow =
      document.body.style.overflow;

    document.body.style.overflow =
      "hidden";

    return () => {
      document.body.style.overflow =
        originalOverflow;
    };
  }, [open]);

  const handleDeleteStory =
    async () => {
      if (
        !activeStory?._id ||
        !isOwner
      ) {
        return;
      }

      const confirmed =
        window.confirm(
          "Delete this story?"
        );

      if (!confirmed) {
        return;
      }

      try {
        setDeleting(true);
        setPaused(true);
        setError("");

        await deleteStory(
          activeStory._id
        );

        const updatedGroups =
          groups
            .map(
              (
                group,
                currentGroupIndex
              ) => {
                if (
                  currentGroupIndex !==
                  groupIndex
                ) {
                  return group;
                }

                return {
                  ...group,
                  stories:
                    group.stories.filter(
                      (story) =>
                        story._id !==
                        activeStory._id
                    ),
                };
              }
            )
            .filter(
              (group) =>
                group.stories.length > 0
            );

        onStoriesUpdated?.(
          updatedGroups
        );

        if (
          activeStories.length > 1
        ) {
          const nextIndex =
            Math.min(
              storyIndex,
              activeStories.length - 2
            );

          setStoryIndex(nextIndex);
          setProgress(0);
          setPaused(false);
          return;
        }

        if (
          updatedGroups.length === 0
        ) {
          onClose();
          return;
        }

        const nextGroupIndex =
          Math.min(
            groupIndex,
            updatedGroups.length - 1
          );

        setGroupIndex(
          nextGroupIndex
        );
        setStoryIndex(0);
        setProgress(0);
        setPaused(false);
      } catch (deleteError) {
        setError(
          deleteError.response?.data
            ?.message ||
            "Failed to delete story."
        );

        setPaused(false);
      } finally {
        setDeleting(false);
      }
    };

  if (
    !open ||
    !activeGroup ||
    !activeStory
  ) {
    return null;
  }

  return (
    <div
      className="story-viewer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Story viewer"
    >
      <button
        type="button"
        className="story-viewer-close"
        onClick={onClose}
        aria-label="Close stories"
      >
        <X size={24} />
      </button>

      <button
        type="button"
        className="story-navigation story-navigation-left"
        onClick={goToPreviousStory}
        disabled={
          groupIndex === 0 &&
          storyIndex === 0
        }
        aria-label="Previous story"
      >
        <ChevronLeft size={28} />
      </button>

      <main
        className="story-viewer-card"
        onMouseEnter={() =>
          setPaused(true)
        }
        onMouseLeave={() =>
          setPaused(false)
        }
        onTouchStart={() =>
          setPaused(true)
        }
        onTouchEnd={() =>
          setPaused(false)
        }
      >
        <div className="story-progress-row">
          {viewedStoryIds.map(
            (storyId, index) => {
              let width = 0;

              if (index < storyIndex) {
                width = 100;
              } else if (
                index === storyIndex
              ) {
                width = progress;
              }

              return (
                <div
                  key={storyId}
                  className="story-progress-track"
                >
                  <span
                    className="story-progress-fill"
                    style={{
                      width: `${width}%`,
                    }}
                  />
                </div>
              );
            }
          )}
        </div>

        <header className="story-viewer-header">
          <div className="story-viewer-user">
            {profileImage ? (
              <img
                src={profileImage}
                alt={displayName}
              />
            ) : (
              <div className="story-viewer-user-placeholder">
                {displayName
                  .charAt(0)
                  .toUpperCase()}
              </div>
            )}

            <div>
              <strong>
                {displayName}
              </strong>

              <span>
                {new Date(
                  activeStory.createdAt
                ).toLocaleTimeString(
                  [],
                  {
                    hour: "2-digit",
                    minute: "2-digit",
                  }
                )}
              </span>
            </div>
          </div>

          {isOwner && (
            <button
              type="button"
              className="story-delete-button"
              onClick={
                handleDeleteStory
              }
              disabled={deleting}
              aria-label="Delete story"
            >
              {deleting ? (
                <LoaderCircle
                  size={19}
                  className="story-loader"
                />
              ) : (
                <Trash2 size={19} />
              )}
            </button>
          )}
        </header>

        <div className="story-viewer-media">
          <img
            src={storyImage}
            alt={`${displayName}'s story`}
            onError={() =>
              setError(
                "Story image could not be loaded."
              )
            }
          />

          <button
            type="button"
            className="story-tap-area story-tap-left"
            onClick={
              goToPreviousStory
            }
            aria-label="Previous story"
          />

          <button
            type="button"
            className="story-tap-area story-tap-right"
            onClick={
              goToNextStory
            }
            aria-label="Next story"
          />

          {paused && !deleting && (
            <span className="story-paused-label">
              Paused
            </span>
          )}
        </div>

        {error && (
          <p className="story-viewer-error">
            {error}
          </p>
        )}
      </main>

      <button
        type="button"
        className="story-navigation story-navigation-right"
        onClick={goToNextStory}
        aria-label="Next story"
      >
        <ChevronRight size={28} />
      </button>
    </div>
  );
};

export default StoryViewer;