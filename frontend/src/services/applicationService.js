import api from "./api";

const config = (token) =>
  token
    ? { headers: { Authorization: `Bearer ${token}` } }
    : {};

export const getApplications = async (token) => {
  const response = await api.get(
    "/applications/",
    config(token)
  );

  return response.data;
};

export const createApplication = async (data, token) => {
  const response = await api.post(
    "/applications/",
    data,
    config(token)
  );

  return response.data;
};

export const updateApplication = async (id, data, token) => {
  const response = await api.put(
    `/applications/${id}`,
    data,
    config(token)
  );

  return response.data;
};

export const deleteApplication = async (id, token) => {
  const response = await api.delete(
    `/applications/${id}`,
    config(token)
  );

  return response.data;
};

export const getApplicationStatistics = async (token) => {
  const response = await api.get(
    "/applications/statistics",
    config(token)
  );

  return response.data;
};