import { useEffect, useRef, useState } from "react";
import {
  ImagePlus,
  LoaderCircle,
  Upload,
  X,
} from "lucide-react";

import { uploadStory } from "../../api/storyApi";

const AddStoryModal = ({
  open,
  onClose,
  onStoryUploaded,
}) => {
  const inputRef = useRef(null);

  const [selectedFile, setSelectedFile] =
    useState(null);

  const [previewUrl, setPreviewUrl] =
    useState("");

  const [uploading, setUploading] =
    useState(false);

  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) {
      return;
    }

    const handleEscape = (event) => {
      if (
        event.key === "Escape" &&
        !uploading
      ) {
        handleClose();
      }
    };

    document.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, [open, uploading]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const resetForm = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setSelectedFile(null);
    setPreviewUrl("");
    setError("");

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const handleClose = () => {
    if (uploading) {
      return;
    }

    resetForm();
    onClose();
  };

  const handleFileChange = (event) => {
  const file =
    event.target.files?.[0];

  if (!file) {
    return;
  }

  if (
    !file.type.startsWith("image/")
  ) {
    setError(
      "Please choose a valid image file."
    );

    event.target.value = "";
    return;
  }

  const maximumSize =
    10 * 1024 * 1024;

  if (file.size > maximumSize) {
    setError(
      "Image size must be less than 10 MB."
    );

    event.target.value = "";
    return;
  }

  if (previewUrl) {
    URL.revokeObjectURL(
      previewUrl
    );
  }

  setSelectedFile(file);

  setPreviewUrl(
    URL.createObjectURL(file)
  );

  setError("");
};

  const handleUpload = async () => {
    if (!selectedFile) {
      setError(
        "Please select an image first."
      );
      return;
    }

    try {
      setUploading(true);
      setError("");

      const formData = new FormData();

      formData.append(
        "image",
        selectedFile
      );

      await uploadStory(formData);

      resetForm();
      await onStoryUploaded();
    } catch (uploadError) {
      setError(
        uploadError.response?.data?.message ||
          "Failed to upload story."
      );
    } finally {
      setUploading(false);
    }
  };

  const handleBackdropClick = (event) => {
    if (
      event.target === event.currentTarget
    ) {
      handleClose();
    }
  };

  if (!open) {
    return null;
  }

  return (
    <div
      className="add-story-backdrop"
      onMouseDown={handleBackdropClick}
    >
      <div
        className="add-story-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-story-title"
      >
        <div className="add-story-modal-header">
          <div>
            <span>Create</span>

            <h2 id="add-story-title">
              Add story
            </h2>
          </div>

          <button
            type="button"
            className="add-story-close"
            onClick={handleClose}
            disabled={uploading}
            aria-label="Close story upload"
          >
            <X size={20} />
          </button>
        </div>

        <div className="add-story-content">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={handleFileChange}
          />

          {previewUrl ? (
            <div className="add-story-preview">
              <img
                src={previewUrl}
                alt="Story preview"
              />

              <button
                type="button"
                className="add-story-change"
                onClick={() =>
                  inputRef.current?.click()
                }
                disabled={uploading}
              >
                <ImagePlus size={18} />
                Change image
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="add-story-dropzone"
              onClick={() =>
                inputRef.current?.click()
              }
            >
              <span className="add-story-dropzone-icon">
                <ImagePlus size={34} />
              </span>

              <strong>
                Select a photo
              </strong>

              <span>
                Choose an image to share for
                24 hours.
              </span>
            </button>
          )}

          {error && (
            <p className="add-story-error">
              {error}
            </p>
          )}

          <div className="add-story-actions">
            <button
              type="button"
              className="add-story-cancel"
              onClick={handleClose}
              disabled={uploading}
            >
              Cancel
            </button>

            <button
              type="button"
              className="add-story-upload"
              onClick={handleUpload}
              disabled={
                !selectedFile || uploading
              }
            >
              {uploading ? (
                <>
                  <LoaderCircle
                    size={18}
                    className="story-loader"
                  />
                  Uploading
                </>
              ) : (
                <>
                  <Upload size={18} />
                  Share story
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddStoryModal;