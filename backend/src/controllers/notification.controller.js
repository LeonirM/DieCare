const notificationService = require('../services/notification.service');

// Register FCM Device Token
exports.registerDevice = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const device = await notificationService.registerDeviceToken(userId, req.body);
    res.status(200).json({
      success: true,
      message: 'Device registered for push notifications',
      device,
    });
  } catch (error) {
    next(error);
  }
};

// Remove/Deactivate FCM Device Token
exports.removeDevice = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { fcmToken } = req.body;
    const result = await notificationService.removeDeviceToken(userId, fcmToken);
    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

// Get notifications with filtering and pagination
exports.getNotifications = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const result = await notificationService.getUserNotifications(userId, req.query);
    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

// Get unread notifications & count
exports.getUnreadCount = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const result = await notificationService.getUnreadCount(userId);
    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

// Mark single notification as read
exports.markAsRead = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const notification = await notificationService.markAsRead(userId, id);
    res.status(200).json({
      success: true,
      notification,
    });
  } catch (error) {
    next(error);
  }
};

// Mark single notification as unread
exports.markAsUnread = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const notification = await notificationService.markAsUnread(userId, id);
    res.status(200).json({
      success: true,
      notification,
    });
  } catch (error) {
    next(error);
  }
};

// Mark all notifications as read
exports.markAllAsRead = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const result = await notificationService.markAllAsRead(userId);
    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

// Delete notification
exports.deleteNotification = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const result = await notificationService.deleteNotification(userId, id);
    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

// Clear all notifications
exports.clearNotifications = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const result = await notificationService.clearNotifications(userId);
    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

// Snooze notification
exports.snoozeNotification = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { minutes } = req.body;
    const notification = await notificationService.snoozeNotification(userId, id, minutes || 15);
    res.status(200).json({
      success: true,
      message: `Notification snoozed for ${minutes || 15} minutes`,
      notification,
    });
  } catch (error) {
    next(error);
  }
};

// Complete notification (e.g. Mark as Taken)
exports.completeNotification = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const notification = await notificationService.completeNotification(userId, id);
    res.status(200).json({
      success: true,
      message: 'Reminder marked as completed',
      notification,
    });
  } catch (error) {
    next(error);
  }
};

// Get notification preferences
exports.getPreferences = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const preferences = await notificationService.getUserPreferences(userId);
    res.status(200).json({
      success: true,
      preferences,
    });
  } catch (error) {
    next(error);
  }
};

// Update notification preferences
exports.updatePreferences = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const preferences = await notificationService.updateUserPreferences(userId, req.body);
    res.status(200).json({
      success: true,
      message: 'Notification preferences updated successfully',
      preferences,
    });
  } catch (error) {
    next(error);
  }
};

// Get Daily Health Checklist
exports.getDailyChecklist = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { date } = req.query;
    const checklist = await notificationService.getDailyChecklist(userId, date);
    res.status(200).json({
      success: true,
      checklist,
    });
  } catch (error) {
    next(error);
  }
};
