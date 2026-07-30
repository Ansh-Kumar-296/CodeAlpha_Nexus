import API from "./api";

export const getConversations = async () => {
  const response = await API.get(
    "/messages/conversations"
  );

  return response.data;
};

export const getMessages = async (userId) => {
  const response = await API.get(
    `/messages/${userId}`
  );

  return response.data;
};

export const sendMessage = async (
  userId,
  formData
) => {
  const response = await API.post(
    `/messages/${userId}`,
    formData
  );

  return response.data;
};

export const markSeen = async (userId) => {
  const response = await API.put(
    `/messages/seen/${userId}`
  );

  return response.data;
};