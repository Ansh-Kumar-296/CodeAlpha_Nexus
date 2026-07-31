import { useState } from "react";

import {
  Heart,
  LoaderCircle,
  MessageCircle,
  Trash2,
} from "lucide-react";

import {
  deletePost,
  likePost,
  unlikePost,
} from "../api/postApi";

import { useAuth } from "../context/AuthContext";
import CommentSection from "./CommentSection";

const SERVER_URL =
  import.meta.env.VITE_SERVER_URL ||
  "http://localhost:5000";

function PostCard({
  post,
  onPostUpdated,
}) {
  const { user } = useAuth();

  const [likeLoading, setLikeLoading] =
    useState(false);

  const [deleteLoading, setDeleteLoading] =
    useState(false);

  const [commentsOpen, setCommentsOpen] =
    useState(true);

  const currentUserId =
    user?._id || user?.id;

  const postUserId =
    post.user?._id || post.user?.id;

  const isLiked = post.likes?.some(
    (like) => {
      const likeId =
        like?._id || like?.id || like;

      return (
        likeId?.toString() ===
        currentUserId?.toString()
      );
    }
  );

  const isOwner =
    postUserId?.toString() ===
    currentUserId?.toString();

  const profileImageUrl = post.user?.profileImage
  ? `${SERVER_URL}${post.user.profileImage}`
  : "";

const postImageUrl = post.image
  ? `${SERVER_URL}${post.image}`
  : "";

  const getPostTime = () => {
    if (!post.createdAt) {
      return "";
    }

    const postDate =
      new Date(post.createdAt);

    if (
      Number.isNaN(postDate.getTime())
    ) {
      return "";
    }

    const difference =
      Date.now() - postDate.getTime();

    const minutes = Math.floor(
      difference / 60000
    );

    const hours = Math.floor(
      minutes / 60
    );

    const days = Math.floor(
      hours / 24
    );

    if (minutes < 1) {
      return "Just now";
    }

    if (minutes < 60) {
      return `${minutes}m ago`;
    }

    if (hours < 24) {
      return `${hours}h ago`;
    }

    if (days < 7) {
      return `${days}d ago`;
    }

    return postDate.toLocaleDateString(
      "en-US",
      {
        month: "short",
        day: "numeric",
        year:
          postDate.getFullYear() !==
          new Date().getFullYear()
            ? "numeric"
            : undefined,
      }
    );
  };

  const handleLike = async () => {
    if (
      likeLoading ||
      deleteLoading
    ) {
      return;
    }

    try {
      setLikeLoading(true);

      if (isLiked) {
        await unlikePost(post._id);
      } else {
        await likePost(post._id);
      }

      await onPostUpdated?.();
    } catch (requestError) {
      alert(
        requestError.response?.data
          ?.message ||
          "Unable to update like"
      );
    } finally {
      setLikeLoading(false);
    }
  };

  const handleDelete = async () => {
    const confirmed =
      window.confirm(
        "Are you sure you want to delete this post?"
      );

    if (!confirmed) {
      return;
    }

    try {
      setDeleteLoading(true);

      await deletePost(post._id);

      await onPostUpdated?.();
    } catch (requestError) {
      alert(
        requestError.response?.data
          ?.message ||
          "Unable to delete post"
      );
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <article className="nexus-post-card">
      <header className="nexus-post-header">
        <div className="nexus-post-user">
          <div className="nexus-post-avatar-wrapper">
            {profileImageUrl ? (
              <img
                className="nexus-post-avatar"
                src={profileImageUrl}
                alt={
                  post.user?.name ||
                  "Nexus user"
                }
              />
            ) : (
              <div className="nexus-post-avatar-placeholder">
                {post.user?.name
                  ?.charAt(0)
                  .toUpperCase() || "U"}
              </div>
            )}

            <span className="nexus-post-status" />
          </div>

          <div className="nexus-post-user-info">
            <div className="nexus-post-name-row">
              <h3>
                {post.user?.name ||
                  "Nexus User"}
              </h3>

              <span className="nexus-post-dot">
                •
              </span>

              {getPostTime() && (
                <time>
                  {getPostTime()}
                </time>
              )}
            </div>

            <p>
              @
              {post.user?.username ||
                "user"}
            </p>
          </div>
        </div>

        {isOwner && (
          <button
            type="button"
            className="nexus-delete-post-button"
            onClick={handleDelete}
            disabled={deleteLoading}
            aria-label="Delete post"
            title="Delete post"
          >
            {deleteLoading ? (
              <LoaderCircle
                size={18}
                className="spin"
              />
            ) : (
              <Trash2 size={18} />
            )}
          </button>
        )}
      </header>

      {post.content && (
        <div className="nexus-post-content">
          <p>{post.content}</p>
        </div>
      )}

      {postImageUrl && (
        <div className="nexus-post-image-wrapper">
          <img
            className="nexus-post-image"
            src={postImageUrl}
            alt={
              post.content ||
              "Nexus post"
            }
            loading="lazy"
          />
        </div>
      )}

      <div className="nexus-post-engagement">
        <div className="nexus-engagement-summary">
          <div className="nexus-like-summary-icon">
            <Heart
              size={12}
              fill="currentColor"
            />
          </div>

          <span>
            {post.likes?.length || 0}{" "}
            {post.likes?.length === 1
              ? "like"
              : "likes"}
          </span>
        </div>

        <button
          type="button"
          className="nexus-comment-summary"
          onClick={() =>
            setCommentsOpen(
              (previous) => !previous
            )
          }
        >
          {post.comments?.length || 0}{" "}
          {post.comments?.length === 1
            ? "comment"
            : "comments"}
        </button>
      </div>

      <div className="nexus-post-actions">
        <button
          type="button"
          className={
            isLiked
              ? "nexus-post-action nexus-like-button liked"
              : "nexus-post-action nexus-like-button"
          }
          onClick={handleLike}
          disabled={
            likeLoading ||
            deleteLoading
          }
          aria-label={
            isLiked
              ? "Unlike post"
              : "Like post"
          }
        >
          {likeLoading ? (
            <LoaderCircle
              size={20}
              className="spin"
            />
          ) : (
            <Heart
              size={20}
              fill={
                isLiked
                  ? "currentColor"
                  : "none"
              }
            />
          )}

          <span>
            {isLiked ? "Liked" : "Like"}
          </span>
        </button>

        <button
          type="button"
          className={
            commentsOpen
              ? "nexus-post-action nexus-comment-button active"
              : "nexus-post-action nexus-comment-button"
          }
          onClick={() =>
            setCommentsOpen(
              (previous) => !previous
            )
          }
        >
          <MessageCircle size={20} />

          <span>Comment</span>
        </button>
      </div>

      {commentsOpen && (
        <div className="nexus-post-comments">
          <CommentSection
            postId={post._id}
          />
        </div>
      )}
    </article>
  );
}

export default PostCard;