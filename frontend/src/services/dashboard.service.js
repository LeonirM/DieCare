import api from './api';

export const getDashboardSummaryApi = async () => {
  const res = await api.get('/dashboard/summary');
  return res.data;
};

export const getBloodSugarSummaryApi = async (days = 7) => {
  const res = await api.get(`/dashboard/blood-sugar?days=${days}`);
  return res.data;
};

export const searchAllLogsApi = async (query) => {
  const res = await api.get(`/search?q=${encodeURIComponent(query)}`);
  return res.data;
};

// Logging CRUD API functions
export const logBloodSugarApi = async (data) => {
  const res = await api.post('/blood-sugar', data);
  return res.data;
};

export const logWaterApi = async (data) => {
  const res = await api.post('/water', data);
  return res.data;
};

export const logWeightApi = async (data) => {
  const res = await api.post('/weight', data);
  return res.data;
};

export const logMealApi = async (data) => {
  const res = await api.post('/meals', data);
  return res.data;
};

export const logExerciseApi = async (data) => {
  const res = await api.post('/exercise', data);
  return res.data;
};

export const logMedicationApi = async (data) => {
  const res = await api.post('/medication', data);
  return res.data;
};

export const logInsulinApi = async (data) => {
  const res = await api.post('/insulin', data);
  return res.data;
};
