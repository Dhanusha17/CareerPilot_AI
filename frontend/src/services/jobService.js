
import api from "./api";

const config = (token) =>
  token
    ? { headers: { Authorization: `Bearer ${token}` } }
    : {};

export const getJobs = async (filters = {}, token) => {
  const response = await api.get("/jobs/", {
    ...config(token),
    params: filters,
  });
  return response.data;
};

export const getAdminJobs = async (token) => {
  const response = await api.get(
    "/jobs/admin/all",
    config(token)
  );
  return response.data;
};

export const getJobDetails = async (id, token) => {
  const response = await api.get(
    `/jobs/${id}`,
    config(token)
  );
  return response.data;
};

export const createJob = async (data, token) => {
  const response = await api.post(
    "/jobs/",
    data,
    config(token)
  );
  return response.data;
};

export const updateJob = async (id, data, token) => {
  const response = await api.put(
    `/jobs/${id}`,
    data,
    config(token)
  );
  return response.data;
};

export const deleteJob = async (id, token) => {
  const response = await api.delete(
    `/jobs/${id}`,
    config(token)
  );
  return response.data;
};

export const publishJob = async (id, token) => {
  const response = await api.patch(
    `/jobs/${id}/publish`,
    {},
    config(token)
  );
  return response.data;
};

export const unpublishJob = async (id, token) => {
  const response = await api.patch(
    `/jobs/${id}/unpublish`,
    {},
    config(token)
  );
  return response.data;
};
export const getJobEligibility = async (id, token) => {
  const response = await api.get(
    `/jobs/${id}/eligibility`,
    config(token)
  );

  return response.data;
};
