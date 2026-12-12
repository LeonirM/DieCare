import api from './api';

export const saveDietQuestionnaireApi = async (data) => {
  const res = await api.post('/diet/questionnaire', data);
  return res.data;
};

export const getDietQuestionnaireApi = async () => {
  const res = await api.get('/diet/questionnaire');
  return res.data;
};

export const generateWeeklyDietApi = async () => {
  const res = await api.post('/diet/generate');
  return res.data;
};

export const getCurrentWeekDietApi = async () => {
  const res = await api.get('/diet/current-week');
  return res.data;
};

export const getDayDietApi = async (dateStr) => {
  const res = await api.get(`/diet/day/${dateStr}`);
  return res.data;
};

export const editMealApi = async (data) => {
  const res = await api.put('/diet/meal', data);
  return res.data;
};

export const replaceMealApi = async (data) => {
  const res = await api.post('/diet/replace-meal', data);
  return res.data;
};

export const completeMealApi = async (data) => {
  const res = await api.post('/diet/complete-meal', data);
  return res.data;
};

export const getShoppingListApi = async () => {
  const res = await api.get('/diet/shopping-list');
  return res.data;
};
