import API from "./api";

export const getPosts = async () => {
  const response = await API.get("/posts");
  return response.data;
};

export const createPost = async (formData) => {
  const response = await API.post("/posts", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
};

export const deletePost = async (id) => {
  const response = await API.delete(`/posts/${id}`);
  return response.data;
};

export const likePost = async (id) => {
  const response = await API.put(`/posts/${id}/like`);
  return response.data;
};

export const unlikePost = async (id) => {
  const response = await API.put(`/posts/${id}/unlike`);
  return response.data;
};

export const getPostsByUser = async (
  userId
) => {
  const response = await API.get(
    `/posts/user/${userId}`
  );

  return response.data;
};