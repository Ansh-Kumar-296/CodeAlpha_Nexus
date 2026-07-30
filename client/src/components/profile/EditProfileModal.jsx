import {
  Camera,
  LoaderCircle,
  X,
} from "lucide-react";

function EditProfileModal({
  open,
  formData,
  preview,
  saving,
  onClose,
  onChange,
  onImageChange,
  onSubmit,
}) {
  if (!open) {
    return null;
  }

  return (
    <div
      className="edit-profile-modal-backdrop"
      onMouseDown={onClose}
    >
      <section
        className="edit-profile-modal"
        onMouseDown={(event) =>
          event.stopPropagation()
        }
      >
        <div className="edit-profile-modal-header">
          <div>
            <span>Personalize your Nexus identity</span>
            <h2>Edit Profile</h2>
          </div>

          <button
            type="button"
            className="edit-profile-close"
            onClick={onClose}
            aria-label="Close edit profile"
          >
            <X size={21} />
          </button>
        </div>

        <form
          className="edit-profile-form"
          onSubmit={onSubmit}
        >
          <div className="edit-profile-photo-section">
            <div className="edit-profile-preview-wrapper">
              {preview ? (
                <img
                  className="edit-profile-preview"
                  src={preview}
                  alt="Selected profile"
                />
              ) : (
                <div className="edit-profile-preview-placeholder">
                  {formData.name
                    ?.charAt(0)
                    .toUpperCase() || "U"}
                </div>
              )}

              <label
                className="edit-profile-camera"
                htmlFor="profile-image-input"
              >
                <Camera size={19} />
              </label>
            </div>

            <div className="edit-profile-photo-copy">
              <strong>Profile photo</strong>

              <span>
                Select an image to preview it
                before saving.
              </span>

              <label
                className="edit-profile-change-photo"
                htmlFor="profile-image-input"
              >
                Change photo
              </label>
            </div>

            <input
              id="profile-image-input"
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              hidden
              onChange={onImageChange}
            />
          </div>

          <div className="edit-profile-field">
            <label htmlFor="profile-name">
              Name
            </label>

            <input
              id="profile-name"
              type="text"
              name="name"
              value={formData.name}
              onChange={onChange}
              placeholder="Enter your name"
              maxLength={50}
              required
            />
          </div>

          <div className="edit-profile-field">
            <div className="edit-profile-label-row">
              <label htmlFor="profile-bio">
                Bio
              </label>

              <span>
                {formData.bio.length}/160
              </span>
            </div>

            <textarea
              id="profile-bio"
              name="bio"
              value={formData.bio}
              onChange={onChange}
              placeholder="Write something about yourself"
              maxLength={160}
              rows={5}
            />
          </div>

          <div className="edit-profile-modal-actions">
            <button
              type="button"
              className="edit-profile-cancel"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="edit-profile-save"
              disabled={saving}
            >
              {saving ? (
                <>
                  <LoaderCircle
                    className="edit-profile-spinner"
                    size={19}
                  />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default EditProfileModal;