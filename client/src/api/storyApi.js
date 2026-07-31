import axios from "axios";

const API = `${
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api"
}/stories`;

const getToken = () =>
  localStorage.getItem("token");

const config = () => ({
  headers: {
    Authorization: `Bearer ${getToken()}`,
  },
});

// Get all stories
export const getStories = async () => {
  const { data } = await axios.get(
    API,
    config()
  );

  return data;
};

// Get one user's stories
export const getUserStories = async (
  userId
) => {
  const { data } = await axios.get(
    `${API}/user/${userId}`,
    config()
  );

  return data;
};

// Upload story
export const uploadStory = async (
  formData
) => {
  const { data } = await axios.post(
    API,
    formData,
    {
      headers: {
        Authorization: `Bearer ${getToken()}`,
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return data;
};

// Mark viewed
export const viewStory = async (
  storyId
) => {
  const { data } = await axios.put(
    `${API}/view/${storyId}`,
    {},
    config()
  );

  return data;
};

// Delete story
export const deleteStory = async (
  storyId
) => {
  const { data } = await axios.delete(
    `${API}/${storyId}`,
    config()
  );

  return data;
};