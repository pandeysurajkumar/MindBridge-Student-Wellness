import apiClient, { setStoredToken, clearStoredToken } from './apiClient';

export const registerStudent = async (payload) => {
  const { data } = await apiClient.post('/auth/register', payload);
  if (data?.data?.token) {
    setStoredToken(data.data.token);
  }
  return data.data;
};

export const loginUser = async (credentials) => {
  const { data } = await apiClient.post('/auth/login', credentials);
  if (data?.data?.token) {
    setStoredToken(data.data.token);
  }
  return data.data;
};

export const logoutUser = async () => {
  try {
    await apiClient.post('/auth/logout');
  } finally {
    clearStoredToken();
  }
};

export const fetchCurrentUser = async () => {
  const { data } = await apiClient.get('/auth/me');
  return data.data.user;
};

export const requestPasswordReset = async (email) => {
  const { data } = await apiClient.post('/auth/forgot-password', { email });
  return data;
};

export const resetPassword = async (token, payload) => {
  const { data } = await apiClient.post(`/auth/reset-password/${token}`, payload);
  return data;
};
