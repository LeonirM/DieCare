const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notification.controller');
const { protect } = require('../middlewares/auth.middleware');

// Protect all notification routes with JWT authentication
router.use(protect);

// Device registration for FCM push
router.post('/device/register', notificationController.registerDevice);
router.post('/device/remove', notificationController.removeDevice);

// Daily Checklist
router.get('/daily-checklist', notificationController.getDailyChecklist);

// Preferences
router.get('/preferences', notificationController.getPreferences);
router.put('/preferences', notificationController.updatePreferences);

// Notification list & unread count
router.get('/unread', notificationController.getUnreadCount);
router.get('/', notificationController.getNotifications);

// Batch & single status updates
router.patch('/read-all', notificationController.markAllAsRead);
router.patch('/:id/read', notificationController.markAsRead);
router.patch('/:id/unread', notificationController.markAsUnread);
router.post('/:id/snooze', notificationController.snoozeNotification);
router.post('/:id/complete', notificationController.completeNotification);

// Deletions
router.delete('/clear', notificationController.clearNotifications);
router.delete('/:id', notificationController.deleteNotification);

module.exports = router;
