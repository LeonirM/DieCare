import api from './api';

export const submitOnboardingApi = async (data) => {
  const res = await api.post('/profile/onboarding', data);
  return res.data;
};

export const getProfileApi = async () => {
  const res = await api.get('/profile');
  return res.data;
};

export const updateProfileApi = async (data) => {
  const res = await api.put('/profile', data);
  return res.data;
};
