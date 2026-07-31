import {
  useEffect,
  useState,
} from "react";

import {
  LoaderCircle,
  MessageCircle,
  Send,
  Trash2,
} from "lucide-react";

import {
  addComment,
  deleteComment,
  getComments,
} from "../api/commentApi";

import { useAuth } from "../context/AuthContext";

const SERVER_URL =
  import.meta.env.VITE_SERVER_URL ||
  "http://localhost:5000";

function CommentSection({ postId }) {
  const { user } = useAuth();

  const [comments, setComments] =
    useState([]);

  const [text, setText] =
    useState("");

  const [loading, setLoading] =
    useState(true);

  const [submitting, setSubmitting] =
    useState(false);

  const [deletingId, setDeletingId] =
    useState("");

  const [error, setError] =
    useState("");

  const currentUserId =
    user?._id || user?.id;

  const loadComments = async () => {
    try {
      setError("");

      const data =
        await getComments(postId);

      setComments(
        data.comments || data
      );
    } catch (requestError) {
      setError(
        requestError.response?.data
          ?.message ||
          "Unable to load comments"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    loadComments();
  }, [postId]);

  const handleSubmit = async (
    event
  ) => {
    event.preventDefault();

    const cleanedText =
      text.trim();

    if (!cleanedText) {
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      await addComment(
        postId,
        cleanedText
      );

      setText("");

      await loadComments();
    } catch (requestError) {
      setError(
        requestError.response?.data
          ?.message ||
          "Unable to add comment"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (
    commentId
  ) => {
    const confirmed =
      window.confirm(
        "Delete this comment?"
      );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(commentId);
      setError("");

      await deleteComment(commentId);

      setComments(
        (previousComments) =>
          previousComments.filter(
            (comment) =>
              comment._id !==
              commentId
          )
      );
    } catch (requestError) {
      setError(
        requestError.response?.data
          ?.message ||
          "Unable to delete comment"
      );
    } finally {
      setDeletingId("");
    }
  };

  return (
    <section className="nexus-comment-section">
      <form
        className="nexus-comment-form"
        onSubmit={handleSubmit}
      >
        <div className="nexus-comment-current-user">
          {user?.profileImage ? (
            <img
              src={`${SERVER_URL}${user.profileImage}`}
              alt={user?.name || "User"}
            />
          ) : (
            <span>
              {user?.name
                ?.charAt(0)
                .toUpperCase() || "U"}
            </span>
          )}
        </div>

        <div className="nexus-comment-input-wrapper">
          <input
            type="text"
            placeholder="Write a comment..."
            value={text}
            onChange={(event) => {
              setText(
                event.target.value
              );

              if (error) {
                setError("");
              }
            }}
            maxLength={300}
          />

          <span className="nexus-comment-counter">
            {text.length}/300
          </span>
        </div>

        <button
          type="submit"
          className="nexus-comment-submit"
          disabled={
            submitting ||
            !text.trim()
          }
          aria-label="Post comment"
          title="Post comment"
        >
          {submitting ? (
            <LoaderCircle
              size={18}
              className="spin"
            />
          ) : (
            <Send size={18} />
          )}

          <span>
            {submitting
              ? "Posting"
              : "Post"}
          </span>
        </button>
      </form>

      {error && (
        <div
          className="nexus-comment-error"
          role="alert"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="nexus-comment-state">
          <LoaderCircle
            size={20}
            className="spin"
          />

          <span>
            Loading comments...
          </span>
        </div>
      ) : comments.length === 0 ? (
        <div className="nexus-comment-state empty">
          <MessageCircle size={21} />

          <div>
            <strong>
              No comments yet
            </strong>

            <span>
              Start the conversation.
            </span>
          </div>
        </div>
      ) : (
        <div className="nexus-comment-list">
          {comments.map(
            (comment) => {
              const commentUserId =
                comment.user?._id ||
                comment.user?.id ||
                comment.user;

              const isOwner =
                commentUserId?.toString() ===
                currentUserId?.toString();

              const profileImageUrl =
                comment.user
                  ?.profileImage
                  ? `${SERVER_URL}${comment.user.profileImage}`
                  : "";

              return (
                <article
                  className="nexus-comment-item"
                  key={comment._id}
                >
                  <div className="nexus-comment-avatar">
                    {profileImageUrl ? (
                      <img
                        src={
                          profileImageUrl
                        }
                        alt={
                          comment.user
                            ?.name ||
                          "User"
                        }
                      />
                    ) : (
                      <span>
                        {comment.user?.name
                          ?.charAt(0)
                          .toUpperCase() ||
                          "U"}
                      </span>
                    )}
                  </div>

                  <div className="nexus-comment-content">
                    <div className="nexus-comment-heading">
                      <div>
                        <strong>
                          {comment.user
                            ?.name ||
                            "User"}
                        </strong>

                        <span>
                          @
                          {comment.user
                            ?.username ||
                            "user"}
                        </span>
                      </div>

                      {isOwner && (
                        <button
                          type="button"
                          className="nexus-delete-comment"
                          onClick={() =>
                            handleDelete(
                              comment._id
                            )
                          }
                          disabled={
                            deletingId ===
                            comment._id
                          }
                          aria-label="Delete comment"
                          title="Delete comment"
                        >
                          {deletingId ===
                          comment._id ? (
                            <LoaderCircle
                              size={15}
                              className="spin"
                            />
                          ) : (
                            <Trash2
                              size={15}
                            />
                          )}
                        </button>
                      )}
                    </div>

                    <p>
                      {comment.text}
                    </p>
                  </div>
                </article>
              );
            }
          )}
        </div>
      )}
    </section>
  );
}

export default CommentSection;