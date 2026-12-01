import apiClient from './apiClient';

export const fetchStudentDashboard = async () => {
  const { data } = await apiClient.get('/dashboard/student');
  return data.data;
};

export const fetchCounsellorDashboard = async () => {
  const { data } = await apiClient.get('/dashboard/counsellor');
  return data.data;
};

export const fetchAdminDashboard = async () => {
  const { data } = await apiClient.get('/dashboard/admin');
  return data.data;
};

export const fetchModeratorDashboard = async () => {
  const { data } = await apiClient.get('/dashboard/moderator');
  return data.data;
};
