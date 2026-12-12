import api from './api';

export const getDocumentsApi = async (params = {}) => {
  const res = await api.get('/reports/documents', { params });
  return res.data;
};

export const getFoldersApi = async () => {
  const res = await api.get('/reports/folders');
  return res.data;
};

export const uploadDocumentApi = async (formData) => {
  const res = await api.post('/reports/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
};

export const updateDocumentApi = async ({ id, data }) => {
  const res = await api.put(`/reports/${id}`, data);
  return res.data;
};

export const deleteDocumentApi = async (id) => {
  const res = await api.delete(`/reports/${id}`);
  return res.data;
};

export const generateHealthReportApi = async () => {
  const res = await api.post('/reports/generate-health-report');
  return res.data;
};

export const getReportHistoryApi = async () => {
  const res = await api.get('/reports/history');
  return res.data;
};

export const compareReportsApi = async ({ reportId1, reportId2 }) => {
  const res = await api.post('/reports/compare', { reportId1, reportId2 });
  return res.data;
};
