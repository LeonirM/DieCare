import api from './api';

export const smartwatchService = {
  // Get connection status
  getStatus: async () => {
    const response = await api.get('/watch/status');
    return response.data;
  },

  // Get Google OAuth consent URL
  getAuthUrl: async () => {
    const response = await api.get('/watch/connect');
    return response.data;
  },

  // Disconnect Google Fit
  disconnect: async () => {
    const response = await api.post('/watch/disconnect');
    return response.data;
  },

  // Trigger manual data sync
  syncNow: async (days = 30) => {
    const response = await api.post('/watch/sync', { days });
    return response.data;
  },

  // Get main dashboard metrics & today summary
  getDashboard: async () => {
    const response = await api.get('/watch/dashboard');
    return response.data;
  },

  // Get ApexCharts trends data
  getAnalytics: async (days = 7) => {
    const response = await api.get('/watch/analytics', { params: { days } });
    return response.data;
  },

  // Get historical table data
  getHistory: async (timeframe = 'last7days') => {
    const response = await api.get('/watch/history', { params: { timeframe } });
    return response.data;
  },

  // Get fitness goals
  getGoals: async () => {
    const response = await api.get('/watch/goals');
    return response.data;
  },

  // Update fitness goals
  updateGoals: async (goalData) => {
    const response = await api.put('/watch/goals', goalData);
    return response.data;
  },

  // Get sync audit history log
  getSyncHistory: async () => {
    const response = await api.get('/watch/sync-history');
    return response.data;
  },
};
