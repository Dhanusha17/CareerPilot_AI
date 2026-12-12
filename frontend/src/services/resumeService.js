
import api from "./api";

const config = (token) =>
  token
    ? {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    : {};

export const getResumes = async (token) => {
  const response = await api.get(
    "/resumes/",
    config(token)
  );

  return response.data;
};

export const createResume = async (data, token) => {
  const response = await api.post(
    "/resumes/",
    data,
    config(token)
  );

  return response.data;
};

export const updateResume = async (id, data, token) => {
  const response = await api.put(
    `/resumes/${id}`,
    data,
    config(token)
  );

  return response.data;
};

export const deleteResume = async (id, token) => {
  const response = await api.delete(
    `/resumes/${id}`,
    config(token)
  );

  return response.data;
};

export const analyzeResumeKeywords = async (
  data,
  token
) => {
  const response = await api.post(
    "/resumes/keywords",
    data,
    config(token)
  );

  return response.data;
};

export const improveResume = async (data, token) => {
  const response = await api.post(
    "/resumes/improve",
    data,
    config(token)
  );

  return response.data;
};

export async function extractResume(file, token) {
  const data = new FormData(); data.append("file", file);
  return (await api.post("/resumes/extract", data, {headers:{Authorization:`Bearer ${token}`, "Content-Type": "multipart/form-data"}})).data;
}
