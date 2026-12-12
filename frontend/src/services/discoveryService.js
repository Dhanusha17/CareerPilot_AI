import api from "./api";

const config = (token) =>
  token
    ? {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    : {};

export const discoverJobs = async (data, token) => {

  const response = await api.post(
    "/discovery/search",
    data,
    config(token)
  );

  return response.data;
};

export const importDiscoveredJob = async (
  data,
  token
) => {

  const response = await api.post(
    "/discovery/import",
    data,
    config(token)
  );

  return response.data;
};