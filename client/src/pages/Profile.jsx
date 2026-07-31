import {
  useEffect,
  useState,
} from "react";

import Navbar from "../components/Navbar";

import ProfileHeader from "../components/profile/ProfileHeader";
import EditProfileModal from "../components/profile/EditProfileModal";
import PostViewerModal from "../components/profile/PostViewerModal";

import {
  getProfile,
  updateProfile,
} from "../api/userApi";

import { getPostsByUser } from "../api/postApi";

import "../components/profile/profile.css";

const SERVER_URL =
  import.meta.env.VITE_SERVER_URL ||
  "http://localhost:5000";

function Profile() {
  const [profile, setProfile] =
    useState(null);

  const [posts, setPosts] = useState([]);

  const [selectedPost, setSelectedPost] =
    useState(null);

  const [formData, setFormData] =
    useState({
      name: "",
      bio: "",
    });

  const [image, setImage] = useState(null);

  const [preview, setPreview] =
    useState("");

  const [editOpen, setEditOpen] =
    useState(false);

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState("");

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getProfile();

      const profileData =
        data.user || data;

      setProfile(profileData);

      setFormData({
        name: profileData.name || "",
        bio: profileData.bio || "",
      });

      if (profileData?._id) {
        try {
          const postsData =
            await getPostsByUser(
              profileData._id
            );

          const userPosts = Array.isArray(
            postsData
          )
            ? postsData
            : postsData.posts || [];

          setPosts(userPosts);
        } catch (postError) {
          console.error(
            "Unable to load profile posts:",
            postError
          );

          setPosts([]);
        }
      }
    } catch (requestError) {
      console.error(
        "Unable to load profile:",
        requestError
      );

      setError(
        requestError.response?.data
          ?.message ||
          "Unable to load profile"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  useEffect(() => {
    if (!editOpen) {
      return;
    }

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        handleCloseEdit();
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
  }, [editOpen, saving]);

  useEffect(() => {
    if (!selectedPost) {
      return;
    }

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setSelectedPost(null);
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
  }, [selectedPost]);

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

  const handleOpenEdit = () => {
    setFormData({
      name: profile?.name || "",
      bio: profile?.bio || "",
    });

    setImage(null);

    if (
      preview &&
      preview.startsWith("blob:")
    ) {
      URL.revokeObjectURL(preview);
    }

    setPreview(
      profile?.profileImage
        ? `${SERVER_URL}${profile.profileImage}`
        : ""
    );

    setError("");
    setEditOpen(true);
  };

  const handleCloseEdit = () => {
    if (saving) {
      return;
    }

    if (
      preview &&
      preview.startsWith("blob:")
    ) {
      URL.revokeObjectURL(preview);
    }

    setPreview("");
    setImage(null);

    setFormData({
      name: profile?.name || "",
      bio: profile?.bio || "",
    });

    setEditOpen(false);
  };

  const handleInputChange = (event) => {
    const { name, value } =
      event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  const handleImageChange = (event) => {
    const selectedImage =
      event.target.files?.[0];

    if (!selectedImage) {
      return;
    }

    if (
      !selectedImage.type.startsWith(
        "image/"
      )
    ) {
      alert(
        "Please select a valid image file"
      );

      event.target.value = "";
      return;
    }

    if (
      selectedImage.size >
      5 * 1024 * 1024
    ) {
      alert(
        "Profile image must be less than 5 MB"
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

    const localPreview =
      URL.createObjectURL(
        selectedImage
      );

    setImage(selectedImage);
    setPreview(localPreview);
  };

  const handleSubmit = async (
    event
  ) => {
    event.preventDefault();

    if (!formData.name.trim()) {
      alert("Name is required");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const profileFormData =
        new FormData();

      profileFormData.append(
        "name",
        formData.name.trim()
      );

      profileFormData.append(
        "bio",
        formData.bio.trim()
      );

      if (image) {
        profileFormData.append(
          "profileImage",
          image
        );
      }

      const response =
        await updateProfile(
          profileFormData
        );

      const updatedProfile =
        response.user ||
        response.updatedUser ||
        response;

      if (updatedProfile?._id) {
        setProfile(updatedProfile);

        setFormData({
          name:
            updatedProfile.name || "",
          bio:
            updatedProfile.bio || "",
        });
      } else {
        await loadProfile();
      }

      if (
        preview &&
        preview.startsWith("blob:")
      ) {
        URL.revokeObjectURL(preview);
      }

      setPreview("");
      setImage(null);
      setEditOpen(false);

      alert(
        "Profile updated successfully"
      );
    } catch (requestError) {
      console.error(
        "Unable to update profile:",
        requestError
      );

      alert(
        requestError.response?.data
          ?.message ||
          "Unable to update profile"
      );
    } finally {
      setSaving(false);
    }
  };

  const handlePostUpdated = (updatedPost) => {
  if (!updatedPost?._id) {
    return;
  }

  setPosts((previousPosts) =>
    previousPosts.map((post) =>
      post._id === updatedPost._id
        ? updatedPost
        : post
    )
  );

  setSelectedPost((previousPost) =>
    previousPost?._id === updatedPost._id
      ? updatedPost
      : previousPost
  );
};

const handlePostDeleted = (postId) => {
  setPosts((previousPosts) =>
    previousPosts.filter(
      (post) => post._id !== postId
    )
  );

  setSelectedPost(null);
};

  if (loading) {
    return (
      <>
        <Navbar />

        <main className="profile-loading-page">
          <div className="profile-loading-card">
            <div className="profile-loading-spinner" />

            <p>Loading profile...</p>
          </div>
        </main>
      </>
    );
  }

  if (error || !profile) {
    return (
      <>
        <Navbar />

        <main className="profile-loading-page">
          <div className="profile-error-card">
            <h2>
              Unable to load profile
            </h2>

            <p>
              {error ||
                "Profile information is unavailable."}
            </p>

            <button
              type="button"
              onClick={loadProfile}
            >
              Try Again
            </button>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="instagram-profile-page">
        <ProfileHeader
          user={profile}
          postCount={posts.length}
          onEdit={handleOpenEdit}
        />

        <section className="instagram-profile-posts">
          <div className="profile-posts-heading">
            <h2>Posts</h2>

            <span>
              {posts.length}{" "}
              {posts.length === 1
                ? "post"
                : "posts"}
            </span>
          </div>

          {posts.length === 0 ? (
            <div className="instagram-empty-posts">
              <div className="empty-posts-icon">
                <span>+</span>
              </div>

              <h3>No posts yet</h3>

              <p>
                Your posts will appear here
                after you create them.
              </p>
            </div>
          ) : (
            <div className="instagram-post-grid">
              {posts.map((post) => (
                <article
                  className="instagram-grid-post"
                  key={post._id}
                  role="button"
                  tabIndex={0}
                  onClick={() =>
                    setSelectedPost(post)
                  }
                  onKeyDown={(event) => {
                    if (
                      event.key === "Enter" ||
                      event.key === " "
                    ) {
                      setSelectedPost(post);
                    }
                  }}
                >
                  {post.image ? (
                    <img
                      src={`${SERVER_URL}${post.image}`}
                      alt={
                        post.content ||
                        "Profile post"
                      }
                    />
                  ) : (
                    <div className="text-only-grid-post">
                      <p>
                        {post.content ||
                          "Post"}
                      </p>
                    </div>
                  )}

                  <div className="instagram-grid-overlay">
                    <span>
                      ♥{" "}
                      {post.likes?.length ||
                        0}
                    </span>

                    <span>
                      ●{" "}
                      {post.comments
                        ?.length || 0}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <EditProfileModal
          open={editOpen}
          formData={formData}
          preview={preview}
          saving={saving}
          onClose={handleCloseEdit}
          onChange={handleInputChange}
          onImageChange={
            handleImageChange
          }
          onSubmit={handleSubmit}
        />

        <PostViewerModal
  open={Boolean(selectedPost)}
  post={selectedPost}
  user={profile}
  onClose={() =>
    setSelectedPost(null)
  }
  onPostUpdated={
    handlePostUpdated
  }
  onPostDeleted={
    handlePostDeleted
  }
/>
      </main>
    </>
  );
}

export default Profile;
