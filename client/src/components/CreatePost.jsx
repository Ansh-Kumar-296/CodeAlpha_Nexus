import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  ImagePlus,
  LoaderCircle,
  Send,
  Sparkles,
  X,
} from "lucide-react";

import { createPost } from "../api/postApi";
import { useAuth } from "../context/AuthContext";

function CreatePost({
  onPostCreated,
}) {
  const { user } = useAuth();

  const fileInputRef =
    useRef(null);

  const [content, setContent] =
    useState("");

  const [image, setImage] =
    useState(null);

  const [preview, setPreview] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const profileImageUrl =
    user?.profileImage
      ? `http://localhost:5000${user.profileImage}`
      : "";

  useEffect(() => {
    return () => {
      if (
        preview &&
        preview.startsWith("blob:")
      ) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const handleImageChange = (event) => {
    const file =
      event.target.files?.[0];

    if (!file) {
      return;
    }

    if (
      !file.type.startsWith("image/")
    ) {
      setError(
        "Please select a valid image file."
      );

      event.target.value = "";
      return;
    }

    if (
      file.size >
      5 * 1024 * 1024
    ) {
      setError(
        "Image must be less than 5 MB."
      );

      event.target.value = "";
      return;
    }

    if (
      preview &&
      preview.startsWith("blob:")
    ) {
      URL.revokeObjectURL(preview);
    }

    setError("");
    setImage(file);
    setPreview(
      URL.createObjectURL(file)
    );
  };

  const removeImage = () => {
    if (
      preview &&
      preview.startsWith("blob:")
    ) {
      URL.revokeObjectURL(preview);
    }

    setImage(null);
    setPreview("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (
    event
  ) => {
    event.preventDefault();

    if (
      !content.trim() &&
      !image
    ) {
      setError(
        "Write something or add a photo."
      );

      return;
    }

    const formData =
      new FormData();

    formData.append(
      "content",
      content.trim()
    );

    if (image) {
      formData.append(
        "image",
        image
      );
    }

    try {
      setLoading(true);
      setError("");

      await createPost(formData);

      setContent("");
      removeImage();

      await onPostCreated?.();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Failed to create post"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      className="create-post"
      onSubmit={handleSubmit}
    >
      <div className="create-post-user-row">
        {profileImageUrl ? (
          <img
            src={profileImageUrl}
            alt={user?.name || "User"}
            className="create-post-avatar"
          />
        ) : (
          <div className="create-post-avatar-placeholder">
            {user?.name
              ?.charAt(0)
              .toUpperCase() || "U"}
          </div>
        )}

        <div>
          <strong>
            {user?.name || "User"}
          </strong>

          <span>
            @{user?.username || "user"}
          </span>
        </div>
      </div>

      <div className="create-post-textarea-wrapper">
        <Sparkles size={19} />

        <textarea
          placeholder="Share something with your Nexus..."
          value={content}
          onChange={(event) => {
            setContent(
              event.target.value
            );

            if (error) {
              setError("");
            }
          }}
          maxLength={1000}
          rows={5}
        />
      </div>

      <div className="create-post-character-count">
        {content.length}/1000
      </div>

      {preview && (
        <div className="create-post-preview">
          <img
            src={preview}
            alt="Selected post preview"
          />

          <button
            type="button"
            className="remove-preview"
            onClick={removeImage}
            aria-label="Remove selected image"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {error && (
        <div className="create-post-error">
          {error}
        </div>
      )}

      <div className="create-post-footer">
        <button
          type="button"
          className="upload-image-btn"
          onClick={() =>
            fileInputRef.current?.click()
          }
        >
          <ImagePlus size={20} />

          <span>Add photo</span>
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          hidden
          onChange={handleImageChange}
        />

        <button
          type="submit"
          className="submit-post-btn"
          disabled={
            loading ||
            (!content.trim() &&
              !image)
          }
        >
          {loading ? (
            <>
              <LoaderCircle
                size={18}
                className="spin"
              />

              <span>Posting...</span>
            </>
          ) : (
            <>
              <Send size={18} />

              <span>Share post</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}

export default CreatePost;