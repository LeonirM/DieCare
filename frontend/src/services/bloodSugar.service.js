import api from './api';

export const createBloodSugarApi = async (data) => {
  const res = await api.post('/blood-sugar', data);
  return res.data;
};

export const getBloodSugarReadingsApi = async (params = {}) => {
  const queryString = new URLSearchParams(params).toString();
  const res = await api.get(`/blood-sugar?${queryString}`);
  return res.data;
};

export const getBloodSugarStatisticsApi = async () => {
  const res = await api.get('/blood-sugar/statistics');
  return res.data;
};

export const getBloodSugarTrendsApi = async (days = 7) => {
  const res = await api.get(`/blood-sugar/trends?days=${days}`);
  return res.data;
};

export const updateBloodSugarApi = async ({ id, ...data }) => {
  const res = await api.put(`/blood-sugar/${id}`, data);
  return res.data;
};

export const deleteBloodSugarApi = async (id) => {
  const res = await api.delete(`/blood-sugar/${id}`);
  return res.data;
};
