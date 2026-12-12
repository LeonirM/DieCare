const googleOAuthService = require('../services/googleOAuth.service');
const fitnessSyncService = require('../services/fitnessSync.service');
const fitnessAnalyticsService = require('../services/fitnessAnalytics.service');
const fitnessGoalService = require('../services/fitnessGoal.service');
const GoogleConnection = require('../models/GoogleConnection');
const SyncHistory = require('../models/SyncHistory');
const env = require('../config/env');

// Get Connection Status
exports.getStatus = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const connection = await GoogleConnection.findOne({ userId });

    res.status(200).json({
      success: true,
      isConnected: connection?.isActive || false,
      connectedAccount: connection?.googleEmail || '',
      lastSyncAt: connection?.lastSyncAt || null,
      lastSyncStatus: connection?.lastSyncStatus || 'idle',
      lastSyncError: connection?.lastSyncError || '',
    });
  } catch (error) {
    next(error);
  }
};

// Generate Google OAuth Auth URL
exports.getAuthUrl = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const authUrl = googleOAuthService.generateAuthUrl(userId);
    res.status(200).json({
      success: true,
      authUrl,
    });
  } catch (error) {
    next(error);
  }
};

// Handle OAuth Callback from Google consent screen
exports.handleOAuthCallback = async (req, res, next) => {
  try {
    const { code, state: userId } = req.query;

    if (!code || !userId) {
      return res.redirect(`${env.clientUrl}/smartwatch?status=error&message=Authorization code missing`);
    }

    await googleOAuthService.handleCallback(userId, code);

    // Trigger initial background sync
    fitnessSyncService.syncUserData(userId, 30).catch((err) => {
      console.error('Initial sync error after connect:', err.message);
    });

    res.redirect(`${env.clientUrl}/smartwatch?status=connected`);
  } catch (error) {
    console.error('OAuth Callback Controller Error:', error);
    res.redirect(`${env.clientUrl}/smartwatch?status=error&message=${encodeURIComponent(error.message)}`);
  }
};

// Disconnect Google Fit
exports.disconnect = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const result = await googleOAuthService.disconnect(userId);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

// Manual "Sync Now" trigger
exports.syncNow = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { days } = req.body;
    const result = await fitnessSyncService.syncUserData(userId, days || 30);
    res.status(200).json({
      success: true,
      message: 'Google Fit data synchronized successfully',
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

// Main Dashboard summary payload
exports.getDashboard = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const data = await fitnessAnalyticsService.getDashboardSummary(userId);
    const timeline = await fitnessAnalyticsService.getTodayTimeline(userId);

    res.status(200).json({
      success: true,
      ...data,
      timeline,
    });
  } catch (error) {
    next(error);
  }
};

// Historical Activity Table
exports.getHistory = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { timeframe } = req.query;
    const history = await fitnessAnalyticsService.getActivityHistory(userId, timeframe);

    res.status(200).json({
      success: true,
      history,
    });
  } catch (error) {
    next(error);
  }
};

// ApexCharts Analytics Trends
exports.getAnalytics = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { days } = req.query;
    const trends = await fitnessAnalyticsService.getAnalyticsTrends(userId, parseInt(days) || 7);

    res.status(200).json({
      success: true,
      ...trends,
    });
  } catch (error) {
    next(error);
  }
};

// Get User Goals
exports.getGoals = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const goals = await fitnessGoalService.getUserGoals(userId);
    res.status(200).json({
      success: true,
      goals,
    });
  } catch (error) {
    next(error);
  }
};

// Update User Goals
exports.updateGoals = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const goals = await fitnessGoalService.updateUserGoals(userId, req.body);
    res.status(200).json({
      success: true,
      message: 'Fitness goals updated successfully',
      goals,
    });
  } catch (error) {
    next(error);
  }
};

// Get Sync Audit Log
exports.getSyncHistory = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const history = await SyncHistory.find({ userId }).sort({ createdAt: -1 }).limit(20);
    res.status(200).json({
      success: true,
      history,
    });
  } catch (error) {
    next(error);
  }
};
