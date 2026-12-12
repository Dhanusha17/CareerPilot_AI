import api from "./api";

const config = (token) =>
  token
    ? {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    : {};

export const getAIStatus = async (token) => {

  const response = await api.get(
    "/ai/status",
    config(token)
  );

  return response.data;
};

export const generateAIResponse = async (
  prompt,
  token
) => {

  const response = await api.post(
    "/ai/generate",
    { prompt },
    config(token)
  );

  return response.data;
};