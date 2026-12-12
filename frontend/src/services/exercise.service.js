import api from './api';

export const getExerciseQuestionnaireApi = async () => {
  const res = await api.get('/exercise/questionnaire');
  return res.data;
};

export const saveExerciseQuestionnaireApi = async (data) => {
  const res = await api.post('/exercise/questionnaire', data);
  return res.data;
};

export const getCurrentWeekExerciseApi = async () => {
  const res = await api.get('/exercise/current-week');
  return res.data;
};

export const getDayExerciseApi = async (date) => {
  const res = await api.get(`/exercise/day/${date}`);
  return res.data;
};

export const generateExercisePlanApi = async () => {
  const res = await api.post('/exercise/generate');
  return res.data;
};

export const completeExerciseApi = async ({ date, slotName, status = 'Completed' }) => {
  const res = await api.put('/exercise/complete', { date, slotName, status });
  return res.data;
};

export const skipExerciseApi = async ({ date, slotName }) => {
  const res = await api.put('/exercise/skip', { date, slotName });
  return res.data;
};

export const getExerciseProgressApi = async () => {
  const res = await api.get('/exercise/progress');
  return res.data;
};
