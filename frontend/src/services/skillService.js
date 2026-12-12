import api from "./api";

const config = (token) =>
  token
    ? {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    : {};

export const getSkillRoles = async (token) => {

  const response = await api.get(
    "/skills/roles",
    config(token)
  );

  return response.data;
};

export const analyzeSkillGap = async (
  data,
  token
) => {

  const response = await api.post(
    "/skills/analyze",
    data,
    config(token)
  );

  return response.data;
};

export const generateSkillRoadmap = async (
  data,
  token
) => {

  const response = await api.post(
    "/skills/roadmap",
    data,
    config(token)
  );

  return response.data;
};