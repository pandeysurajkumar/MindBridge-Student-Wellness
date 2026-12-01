import axios from 'axios';

const TOKEN_KEY = 'mindbridge_access_token';

export const getStoredToken = () => localStorage.getItem(TOKEN_KEY);
export const setStoredToken = (token) => {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  }
};
export const clearStoredToken = () => localStorage.removeItem(TOKEN_KEY);

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

apiClient.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'An unexpected error occurred.';
    const formattedError = new Error(message);
    formattedError.statusCode = error.response?.status;
    formattedError.errors = error.response?.data?.errors || [];
    return Promise.reject(formattedError);
  }
);

export default apiClient;
