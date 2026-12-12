import api from './api';

export const createInsulinApi = async (data) => {
  const res = await api.post('/insulin', data);
  return res.data;
};

export const getInsulinSchedulesApi = async (status) => {
  const res = await api.get(`/insulin${status ? `?status=${status}` : ''}`);
  return res.data;
};

export const updateInsulinApi = async ({ id, ...data }) => {
  const res = await api.put(`/insulin/${id}`, data);
  return res.data;
};

export const deleteInsulinApi = async (id) => {
  const res = await api.delete(`/insulin/${id}`);
  return res.data;
};

export const logInsulinDoseApi = async (data) => {
  const res = await api.post('/insulin/log', data);
  return res.data;
};

export const getInsulinHistoryApi = async () => {
  const res = await api.get('/insulin/history');
  return res.data;
};
