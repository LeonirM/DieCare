import api from './api';

export const notificationService = {
  // Register FCM Device Token
  registerDeviceToken: async (deviceData) => {
    const response = await api.post('/notifications/device/register', deviceData);
    return response.data;
  },

  // Remove Device Token
  removeDeviceToken: async (fcmToken) => {
    const response = await api.post('/notifications/device/remove', { fcmToken });
    return response.data;
  },

  // Get notifications with filters
  getNotifications: async (params = {}) => {
    const response = await api.get('/notifications', { params });
    return response.data;
  },

  // Get unread notification count
  getUnreadCount: async () => {
    const response = await api.get('/notifications/unread');
    return response.data;
  },

  // Mark single as read
  markAsRead: async (id) => {
    const response = await api.patch(`/notifications/${id}/read`);
    return response.data;
  },

  // Mark single as unread
  markAsUnread: async (id) => {
    const response = await api.patch(`/notifications/${id}/unread`);
    return response.data;
  },

  // Mark all as read
  markAllAsRead: async () => {
    const response = await api.patch('/notifications/read-all');
    return response.data;
  },

  // Delete notification
  deleteNotification: async (id) => {
    const response = await api.delete(`/notifications/${id}`);
    return response.data;
  },

  // Clear all notifications
  clearNotifications: async () => {
    const response = await api.delete('/notifications/clear');
    return response.data;
  },

  // Snooze notification
  snoozeNotification: async (id, minutes) => {
    const response = await api.post(`/notifications/${id}/snooze`, { minutes });
    return response.data;
  },

  // Mark completed (e.g. Mark Taken)
  completeNotification: async (id) => {
    const response = await api.post(`/notifications/${id}/complete`);
    return response.data;
  },

  // Get preferences
  getPreferences: async () => {
    const response = await api.get('/notifications/preferences');
    return response.data;
  },

  // Update preferences
  updatePreferences: async (preferenceData) => {
    const response = await api.put('/notifications/preferences', preferenceData);
    return response.data;
  },

  // Get daily checklist
  getDailyChecklist: async (date) => {
    const response = await api.get('/notifications/daily-checklist', { params: { date } });
    return response.data;
  },
};
