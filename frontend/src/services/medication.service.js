import api from './api';

export const createMedicationApi = async (data) => {
  const res = await api.post('/medications', data);
  return res.data;
};

export const getMedicationsApi = async (status) => {
  const res = await api.get(`/medications${status ? `?status=${status}` : ''}`);
  return res.data;
};

export const updateMedicationApi = async ({ id, ...data }) => {
  const res = await api.put(`/medications/${id}`, data);
  return res.data;
};

export const deleteMedicationApi = async (id) => {
  const res = await api.delete(`/medications/${id}`);
  return res.data;
};

export const logMedicationAdherenceApi = async (data) => {
  const res = await api.post('/medications/log', data);
  return res.data;
};

export const getMedicationHistoryApi = async () => {
  const res = await api.get('/medications/history');
  return res.data;
};
