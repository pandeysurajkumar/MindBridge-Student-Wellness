import apiClient from './apiClient';

export const fetchOwnProfile = async () => {
  const { data } = await apiClient.get('/users/profile');
  return data.data.user;
};

export const updateOwnProfile = async (payload) => {
  const { data } = await apiClient.patch('/users/profile', payload);
  return data.data.user;
};
