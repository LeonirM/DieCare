import api from './api';

export const getReportDataApi = async (type = 'monthly') => {
  const res = await api.get(`/reports/${type}`);
  return res.data;
};

export const getHealthTimelineGroupedApi = async () => {
  const res = await api.get('/timeline');
  return res.data;
};
