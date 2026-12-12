
import api from "./api";

const authHeaders = (token) => ({
  headers: {
    Authorization: `Bearer ${token}`,
  },
});

export const getStudents = async (token) => {
  const response = await api.get(
    "/admin/students",
    authHeaders(token)
  );

  return response.data;
};

export const getStatistics = async (token) => {
  const response = await api.get(
    "/admin/statistics",
    authHeaders(token)
  );

  return response.data;
};

export const updateStudentStatus = async (
  studentId,
  status,
  token
) => {
  const response = await api.patch(
    `/admin/students/${studentId}/status`,
    { status },
    authHeaders(token)
  );

  return response.data;
};
