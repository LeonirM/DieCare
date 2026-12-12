import api from './api';

export const createReminderApi = async (data) => {
  const res = await api.post('/reminders', data);
  return res.data;
};

export const getRemindersApi = async () => {
  const res = await api.get('/reminders');
  return res.data;
};

export const updateReminderApi = async ({ id, ...data }) => {
  const res = await api.put(`/reminders/${id}`, data);
  return res.data;
};

export const deleteReminderApi = async (id) => {
  const res = await api.delete(`/reminders/${id}`);
  return res.data;
};

export const getTimelineApi = async () => {
  const res = await api.get('/reminders/timeline');
  return res.data;
};
