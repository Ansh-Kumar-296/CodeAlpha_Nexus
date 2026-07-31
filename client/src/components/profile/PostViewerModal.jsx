import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Heart,
  LoaderCircle,
  MessageCircle,
  Send,
  Trash2,
  X,
} from "lucide-react";

import {
  deletePost,
  likePost,
  unlikePost,
} from "../../api/postApi";

import {
  addComment,
  deleteComment,
  getComments,
} from "../../api/commentApi";

import { useAuth } from "../../context/AuthContext";

const SERVER_URL =
  import.meta.env.VITE_SERVER_URL ||
  "http://localhost:5000";

function PostViewerModal({
  post,
  user: profileUser,
  open,
  onClose,
  onPostUpdated,
  onPostDeleted,
}) {
  const { user: currentUser } = useAuth();

  const [comments, setComments] =
    useState([]);

  const [commentText, setCommentText] =
    useState("");

  const [loadingComments, setLoadingComments] =
    useState(false);

  const [submittingComment, setSubmittingComment] =
    useState(false);

  const [likeLoading, setLikeLoading] =
    useState(false);

  const [deleteLoading, setDeleteLoading] =
    useState(false);

  const [deletingCommentId, setDeletingCommentId] =
    useState(null);

  const currentUserId =
    currentUser?._id || currentUser?.id;

  const postOwner =
    post?.user || profileUser;

  const postOwnerId =
    postOwner?._id || postOwner?.id;

  const isOwner =
    currentUserId?.toString() ===
    postOwnerId?.toString();

  const isLiked = useMemo(() => {
    return post?.likes?.some((like) => {
      const likeId =
        like?._id || like?.id || like;

      return (
        likeId?.toString() ===
        currentUserId?.toString()
      );
    });
  }, [post?.likes, currentUserId]);

  const loadComments = async () => {
    if (!post?._id) return;

    try {
      setLoadingComments(true);

      const response = await getComments(
        post._id
      );

      const commentList = Array.isArray(
        response
      )
        ? response
        : response.comments || [];

      setComments(commentList);
    } catch (error) {
      console.error(
        "Unable to load comments:",
        error
      );

      setComments([]);
    } finally {
      setLoadingComments(false);
    }
  };

  useEffect(() => {
    if (open && post?._id) {
      setCommentText("");
      loadComments();
    }
  }, [open, post?._id]);

  const handleLike = async () => {
    if (!post?._id || likeLoading) return;

    try {
      setLikeLoading(true);

      if (isLiked) {
        await unlikePost(post._id);

        const updatedPost = {
          ...post,
          likes:
            post.likes?.filter((like) => {
              const likeId =
                like?._id ||
                like?.id ||
                like;

              return (
                likeId?.toString() !==
                currentUserId?.toString()
              );
            }) || [],
        };

        onPostUpdated(updatedPost);
      } else {
        await likePost(post._id);

        const updatedPost = {
          ...post,
          likes: [
            ...(post.likes || []),
            currentUserId,
          ],
        };

        onPostUpdated(updatedPost);
      }
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Unable to update like"
      );
    } finally {
      setLikeLoading(false);
    }
  };

  const handleAddComment = async (
    event
  ) => {
    event.preventDefault();

    const trimmedComment =
      commentText.trim();

    if (!trimmedComment) return;

    try {
      setSubmittingComment(true);

      const response = await addComment(
        post._id,
        trimmedComment
      );

      const createdComment =
        response.comment || response;

      if (createdComment?._id) {
        setComments((previousComments) => [
          ...previousComments,
          createdComment,
        ]);
      } else {
        await loadComments();
      }

      setCommentText("");

      onPostUpdated({
        ...post,
        comments: [
          ...(post.comments || []),
          createdComment?._id ||
            createdComment,
        ],
      });
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Unable to add comment"
      );
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDeleteComment = async (
    commentId
  ) => {
    const confirmed = window.confirm(
      "Delete this comment?"
    );

    if (!confirmed) return;

    try {
      setDeletingCommentId(commentId);

      await deleteComment(commentId);

      setComments((previousComments) =>
        previousComments.filter(
          (comment) =>
            comment._id !== commentId
        )
      );

      onPostUpdated({
        ...post,
        comments:
          post.comments?.filter(
            (comment) => {
              const id =
                comment?._id ||
                comment?.id ||
                comment;

              return id !== commentId;
            }
          ) || [],
      });
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Unable to delete comment"
      );
    } finally {
      setDeletingCommentId(null);
    }
  };

  const handleDeletePost = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this post?"
    );

    if (!confirmed) return;

    try {
      setDeleteLoading(true);

      await deletePost(post._id);

      onPostDeleted(post._id);
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Unable to delete post"
      );
    } finally {
      setDeleteLoading(false);
    }
  };

  const getCommentOwnerId = (
    comment
  ) => {
    return (
      comment?.user?._id ||
      comment?.user?.id ||
      comment?.user
    );
  };

  const canDeleteComment = (
    comment
  ) => {
    const commentOwnerId =
      getCommentOwnerId(comment);

    return (
      commentOwnerId?.toString() ===
        currentUserId?.toString() ||
      isOwner
    );
  };

  if (!open || !post) {
    return null;
  }

  return (
    <div
      className="post-viewer-backdrop"
      onMouseDown={onClose}
    >
      <section
        className="post-viewer post-viewer-instagram"
        onMouseDown={(event) =>
          event.stopPropagation()
        }
      >
        <button
          type="button"
          className="post-viewer-close"
          onClick={onClose}
          aria-label="Close post"
        >
          <X size={22} />
        </button>

        <div className="post-viewer-media">
          {post.image ? (
            <img
              src={`${SERVER_URL}${post.image}`}
              alt={
                post.content ||
                "Profile post"
              }
            />
          ) : (
            <div className="post-viewer-text">
              <p>
                {post.content ||
                  "No content"}
              </p>
            </div>
          )}
        </div>

        <aside className="post-viewer-panel">
          <header className="post-viewer-panel-header">
            <div className="post-viewer-author">
              {postOwner?.profileImage ? (
                <img
                  src={`${SERVER_URL}${postOwner.profileImage}`}
                  alt={
                    postOwner.name || "User"
                  }
                />
              ) : (
                <div className="post-viewer-avatar-placeholder">
                  {postOwner?.name
                    ?.charAt(0)
                    .toUpperCase() || "U"}
                </div>
              )}

              <div>
                <strong>
                  {postOwner?.name ||
                    "User"}
                </strong>

                <span>
                  @
                  {postOwner?.username ||
                    "user"}
                </span>
              </div>
            </div>

            {isOwner && (
              <button
                type="button"
                className="post-viewer-delete-post"
                onClick={handleDeletePost}
                disabled={deleteLoading}
                title="Delete post"
              >
                {deleteLoading ? (
                  <LoaderCircle
                    size={19}
                    className="post-viewer-loader"
                  />
                ) : (
                  <Trash2 size={19} />
                )}
              </button>
            )}
          </header>

          <div className="post-viewer-comments-area">
            {post.content && post.image && (
              <div className="post-viewer-caption-row">
                <strong>
                  {postOwner?.username ||
                    postOwner?.name ||
                    "user"}
                </strong>

                <p>{post.content}</p>
              </div>
            )}

            {loadingComments ? (
              <div className="post-comments-loading">
                <LoaderCircle
                  size={28}
                  className="post-viewer-loader"
                />

                <span>
                  Loading comments...
                </span>
              </div>
            ) : comments.length === 0 ? (
              <div className="post-comments-empty">
                <MessageCircle size={34} />

                <strong>
                  No comments yet
                </strong>

                <span>
                  Start the conversation.
                </span>
              </div>
            ) : (
              <div className="post-viewer-comments-list">
                {comments.map((comment) => {
                  const commentUser =
                    comment.user;

                  return (
                    <div
                      className="post-viewer-comment"
                      key={comment._id}
                    >
                      {commentUser?.profileImage ? (
                        <img
                          src={`${SERVER_URL}${commentUser.profileImage}`}
                          alt={
                            commentUser.name ||
                            "User"
                          }
                        />
                      ) : (
                        <div className="post-comment-avatar-placeholder">
                          {commentUser?.name
                            ?.charAt(0)
                            .toUpperCase() ||
                            "U"}
                        </div>
                      )}

                      <div className="post-viewer-comment-body">
                        <p>
                          <strong>
                            {commentUser?.username ||
                              commentUser?.name ||
                              "user"}
                          </strong>{" "}
                          {comment.text}
                        </p>
                      </div>

                      {canDeleteComment(
                        comment
                      ) && (
                        <button
                          type="button"
                          className="post-comment-delete"
                          onClick={() =>
                            handleDeleteComment(
                              comment._id
                            )
                          }
                          disabled={
                            deletingCommentId ===
                            comment._id
                          }
                          title="Delete comment"
                        >
                          {deletingCommentId ===
                          comment._id ? (
                            <LoaderCircle
                              size={16}
                              className="post-viewer-loader"
                            />
                          ) : (
                            <Trash2 size={16} />
                          )}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="post-viewer-bottom">
            <div className="post-viewer-actions">
              <button
                type="button"
                className={`post-viewer-like ${
                  isLiked ? "liked" : ""
                }`}
                onClick={handleLike}
                disabled={likeLoading}
              >
                {likeLoading ? (
                  <LoaderCircle
                    size={24}
                    className="post-viewer-loader"
                  />
                ) : (
                  <Heart
                    size={25}
                    fill={
                      isLiked
                        ? "currentColor"
                        : "none"
                    }
                  />
                )}
              </button>

              <MessageCircle size={25} />
            </div>

            <strong className="post-viewer-like-count">
              {post.likes?.length || 0}{" "}
              {post.likes?.length === 1
                ? "like"
                : "likes"}
            </strong>

            <span className="post-viewer-comment-count">
              {comments.length}{" "}
              {comments.length === 1
                ? "comment"
                : "comments"}
            </span>

            <form
              className="post-viewer-comment-form"
              onSubmit={handleAddComment}
            >
              <input
                type="text"
                value={commentText}
                onChange={(event) =>
                  setCommentText(
                    event.target.value
                  )
                }
                placeholder="Add a comment..."
                maxLength={300}
                disabled={
                  submittingComment
                }
              />

              <button
                type="submit"
                disabled={
                  !commentText.trim() ||
                  submittingComment
                }
              >
                {submittingComment ? (
                  <LoaderCircle
                    size={19}
                    className="post-viewer-loader"
                  />
                ) : (
                  <Send size={19} />
                )}
              </button>
            </form>
          </div>
        </aside>
      </section>
    </div>
  );
}

export default PostViewerModal;