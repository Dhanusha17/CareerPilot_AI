import api from "./api";

const config = (token) =>
  token
    ? {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    : {};

export const generateInterviewQuestion = async (
  data,
  token
) => {
  const response = await api.post(
    "/interviews/question",
    data,
    config(token)
  );

  return response.data;
};

export const evaluateInterviewAnswer = async (
  data,
  token
) => {
  const response = await api.post(
    "/interviews/evaluate",
    data,
    config(token)
  );

  return response.data;
};