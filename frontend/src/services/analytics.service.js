import api from './api';

export const getDashboardAnalyticsApi = async (period = 30) => {
  const res = await api.get(`/analytics/dashboard?period=${period}`);
  return res.data;
};
