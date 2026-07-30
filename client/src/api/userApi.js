import API from "./api";

export const getAllUsers = async () => {
  const response = await API.get("/users");
  return response.data;
};

export const searchUsers = async (query) => {
  const response = await API.get("/users/search", {
    params: {
      q: query,
    },
  });

  return response.data;
};

export const getProfile = async () => {
  const response = await API.get("/users/profile");
  return response.data;
};

export const getUserProfile = async (id) => {
  const response = await API.get(`/users/${id}`);
  return response.data;
};

export const updateProfile = async (formData) => {
  const response = await API.put(
    "/users/profile",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
};

export const followUser = async (id) => {
  const response = await API.put(`/users/${id}/follow`);
  return response.data;
};

export const unfollowUser = async (id) => {
  const response = await API.put(`/users/${id}/unfollow`);
  return response.data;
};

export const getUserById = async (userId) => {
  const response = await API.get(`/users/${userId}`);
  return response.data;
};