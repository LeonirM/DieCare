import api from './api';

export const getHealthScoreApi = async () => {
  const res = await api.get('/health-score');
  return res.data;
};
