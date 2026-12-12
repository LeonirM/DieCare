import api from './api';

export const generateAiDietApi = async () => {
  const res = await api.post('/ai/generate-diet');
  return res.data;
};

export const getTodayDietApi = async () => {
  const res = await api.get('/diet');
  return res.data;
};

export const getDietHistoryApi = async () => {
  const res = await api.get('/diet/history');
  return res.data;
};

export const getRecommendationsApi = async () => {
  const res = await api.get('/recommendations');
  return res.data;
};

// AI Health Assistant Chatbot APIs
export const sendChatMessageApi = async (chatId, message) => {
  const res = await api.post('/ai/chat', { chatId, message });
  return res.data;
};

export const getChatHistoryApi = async () => {
  const res = await api.get('/ai/history');
  return res.data;
};

export const getChatDetailsApi = async (chatId) => {
  const res = await api.get(`/ai/chat/${chatId}`);
  return res.data;
};

export const deleteChatApi = async (chatId) => {
  const res = await api.delete(`/ai/chat/${chatId}`);
  return res.data;
};

export const renameChatApi = async (chatId, title) => {
  const res = await api.put(`/ai/chat/${chatId}`, { title });
  return res.data;
};

export const getWeeklySummaryApi = async () => {
  const res = await api.post('/ai/weekly-summary');
  return res.data;
};

export const getDailyInsightApi = async () => {
  const res = await api.post('/ai/daily-insight');
  return res.data;
};

export const getPatientSnapshotApi = async () => {
  const res = await api.get('/ai/patient-snapshot');
  return res.data;
};
