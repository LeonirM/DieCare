const Notification = require('../models/Notification');
const NotificationDevice = require('../models/NotificationDevice');
const NotificationPreference = require('../models/NotificationPreference');
const Medication = require('../models/Medication');
const InsulinSchedule = require('../models/InsulinSchedule');
const Reminder = require('../models/Reminder');
const WeeklyDietPlan = require('../models/WeeklyDietPlan');
const WeeklyExercisePlan = require('../models/WeeklyExercisePlan');
const firebaseAdmin = require('./firebaseAdmin.service');

class NotificationService {
  /**
   * Get or create user notification preferences
   */
  async getUserPreferences(userId) {
    let prefs = await NotificationPreference.findOne({ userId });
    if (!prefs) {
      prefs = await NotificationPreference.create({ userId });
    }
    return prefs;
  }

  /**
   * Update notification preferences
   */
  async updateUserPreferences(userId, updateData) {
    let prefs = await NotificationPreference.findOne({ userId });
    if (!prefs) {
      prefs = new NotificationPreference({ userId, ...updateData });
    } else {
      if (updateData.channels) {
        prefs.channels = { ...prefs.channels, ...updateData.channels };
      }
      if (updateData.types) {
        prefs.types = { ...prefs.types, ...updateData.types };
      }
      if (updateData.timezone) {
        prefs.timezone = updateData.timezone;
      }
    }
    await prefs.save();
    return prefs;
  }

  /**
   * Register or update FCM registration token for user device
   */
  async registerDeviceToken(userId, { fcmToken, deviceType, browser, platform }) {
    if (!fcmToken) {
      throw new Error('FCM token is required');
    }

    let device = await NotificationDevice.findOne({ fcmToken });
    if (device) {
      device.userId = userId;
      device.isActive = true;
      device.deviceType = deviceType || device.deviceType;
      device.browser = browser || device.browser;
      device.platform = platform || device.platform;
      device.lastUsedAt = new Date();
    } else {
      device = new NotificationDevice({
        userId,
        fcmToken,
        deviceType: deviceType || 'web',
        browser: browser || 'Unknown Browser',
        platform: platform || 'Unknown Platform',
        isActive: true,
        lastUsedAt: new Date(),
      });
    }

    await device.save();
    return device;
  }

  /**
   * Deactivate FCM token for user
   */
  async removeDeviceToken(userId, fcmToken) {
    if (!fcmToken) {
      await NotificationDevice.updateMany({ userId }, { isActive: false });
      return { success: true, message: 'All devices deactivated' };
    }
    await NotificationDevice.findOneAndUpdate(
      { userId, fcmToken },
      { isActive: false }
    );
    return { success: true, message: 'Device token deactivated' };
  }

  /**
   * Create a notification record and dispatch Web Push if enabled
   */
  async createNotification(data) {
    const {
      userId,
      type,
      title,
      message,
      module = 'reminders',
      priority = 'normal',
      scheduledFor = new Date(),
      relatedId = null,
      actionUrl = '/dashboard',
      metadata = {},
    } = data;

    // Check user preferences
    const prefs = await this.getUserPreferences(userId);
    const globalInApp = prefs.channels?.inApp !== false;
    const globalPush = prefs.channels?.push !== false;
    
    const typePref = prefs.types?.[type] || { inApp: true, push: true };
    const deliverInApp = globalInApp && typePref.inApp !== false;
    const deliverPush = globalPush && typePref.push !== false;

    // Create Notification Record in MongoDB
    const notification = await Notification.create({
      userId,
      type,
      title,
      message,
      module,
      priority,
      scheduledFor,
      sentAt: new Date(),
      status: 'Sent',
      relatedId,
      actionUrl,
      channels: {
        inApp: deliverInApp,
        push: deliverPush,
      },
      metadata,
    });

    // Deliver Web Push Notification if user opted in for push
    if (deliverPush) {
      const activeDevices = await NotificationDevice.find({ userId, isActive: true });
      if (activeDevices.length > 0) {
        const tokens = activeDevices.map((d) => d.fcmToken);
        const pushResult = await firebaseAdmin.sendPushToTokens(tokens, {
          title,
          body: message,
          data: {
            type,
            actionUrl,
            notificationId: String(notification._id),
          },
        });

        // Deactivate invalid tokens if reported by FCM
        if (pushResult.invalidTokens && pushResult.invalidTokens.length > 0) {
          await NotificationDevice.updateMany(
            { fcmToken: { $in: pushResult.invalidTokens } },
            { isActive: false }
          );
        }

        if (pushResult.successCount > 0) {
          await NotificationDevice.updateMany(
            { userId, fcmToken: { $in: tokens } },
            { lastSuccessfulPushAt: new Date() }
          );
        }
      }
    }

    return notification;
  }

  /**
   * Get user notifications with filtering, date ranges, and pagination
   */
  async getUserNotifications(userId, query = {}) {
    const { category, type, isRead, timeframe, limit = 50, page = 1 } = query;
    const filter = { userId };

    const selectedType = type || category;
    if (selectedType && selectedType.toUpperCase() !== 'ALL') {
      filter.type = selectedType.toUpperCase();
    }

    if (isRead !== undefined && isRead !== null && isRead !== '') {
      filter.isRead = isRead === 'true' || isRead === true;
    }

    if (timeframe) {
      const now = new Date();
      let startDate = new Date();

      if (timeframe === 'today') {
        startDate.setHours(0, 0, 0, 0);
      } else if (timeframe === 'yesterday') {
        startDate.setDate(startDate.getDate() - 1);
        startDate.setHours(0, 0, 0, 0);
        const endDate = new Date(startDate);
        endDate.setHours(23, 59, 59, 999);
        filter.createdAt = { $gte: startDate, $lte: endDate };
      } else if (timeframe === 'last7days') {
        startDate.setDate(startDate.getDate() - 7);
        filter.createdAt = { $gte: startDate };
      } else if (timeframe === 'last30days') {
        startDate.setDate(startDate.getDate() - 30);
        filter.createdAt = { $gte: startDate };
      }

      if (timeframe === 'today') {
        filter.createdAt = { $gte: startDate };
      }
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const notifications = await Notification.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Notification.countDocuments(filter);
    const unreadCount = await Notification.countDocuments({ userId, isRead: false });

    return {
      notifications,
      total,
      unreadCount,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)) || 1,
    };
  }

  /**
   * Get unread notifications count and top unread items
   */
  async getUnreadCount(userId) {
    const unreadCount = await Notification.countDocuments({ userId, isRead: false });
    const recentUnread = await Notification.find({ userId, isRead: false })
      .sort({ createdAt: -1 })
      .limit(5);

    return { unreadCount, recentUnread };
  }

  /**
   * Mark single notification as read
   */
  async markAsRead(userId, notificationId) {
    const notification = await Notification.findOneAndUpdate(
      { _id: notificationId, userId },
      { isRead: true, readAt: new Date(), status: 'Read' },
      { new: true }
    );
    if (!notification) throw new Error('Notification not found');
    return notification;
  }

  /**
   * Mark single notification as unread
   */
  async markAsUnread(userId, notificationId) {
    const notification = await Notification.findOneAndUpdate(
      { _id: notificationId, userId },
      { isRead: false, readAt: null },
      { new: true }
    );
    if (!notification) throw new Error('Notification not found');
    return notification;
  }

  /**
   * Mark all notifications as read for user
   */
  async markAllAsRead(userId) {
    await Notification.updateMany(
      { userId, isRead: false },
      { isRead: true, readAt: new Date(), status: 'Read' }
    );
    return { success: true, message: 'All notifications marked as read' };
  }

  /**
   * Delete single notification
   */
  async deleteNotification(userId, notificationId) {
    const result = await Notification.findOneAndDelete({ _id: notificationId, userId });
    if (!result) throw new Error('Notification not found');
    return { success: true, message: 'Notification deleted' };
  }

  /**
   * Clear all notifications for user
   */
  async clearNotifications(userId) {
    await Notification.deleteMany({ userId });
    return { success: true, message: 'All notifications cleared' };
  }

  /**
   * Snooze a notification by X minutes
   */
  async snoozeNotification(userId, notificationId, minutes = 15) {
    const snoozeTimeMs = parseInt(minutes) * 60 * 1000;
    const snoozedUntil = new Date(Date.now() + snoozeTimeMs);

    const notification = await Notification.findOne({ _id: notificationId, userId });
    if (!notification) throw new Error('Notification not found');

    notification.snoozedUntil = snoozedUntil;
    notification.snoozeCount = (notification.snoozeCount || 0) + 1;
    notification.status = 'Pending';
    notification.scheduledFor = snoozedUntil;
    await notification.save();

    return notification;
  }

  /**
   * Complete a notification
   */
  async completeNotification(userId, notificationId) {
    const notification = await Notification.findOneAndUpdate(
      { _id: notificationId, userId },
      { status: 'Completed', isRead: true, readAt: new Date() },
      { new: true }
    );
    if (!notification) throw new Error('Notification not found');
    return notification;
  }

  /**
   * Get Daily Health Checklist aggregating tasks from module schedules
   */
  async getDailyChecklist(userId, dateStr) {
    const targetDate = dateStr || new Date().toISOString().split('T')[0];
    const tasks = [];

    // 1. Medications
    const medications = await Medication.find({ userId, status: 'Active' });
    medications.forEach((med) => {
      const times = med.times && med.times.length > 0 ? med.times : ['Morning'];
      times.forEach((t) => {
        let timeFormatted = t;
        if (t === 'Morning') timeFormatted = '08:00 AM';
        if (t === 'Afternoon') timeFormatted = '01:00 PM';
        if (t === 'Evening') timeFormatted = '06:00 PM';
        if (t === 'Night') timeFormatted = '09:00 PM';

        tasks.push({
          id: `med_${med._id}_${t}`,
          type: 'MEDICATION',
          title: `Take ${med.medicineName} (${med.dosage} ${med.unit || ''})`,
          time: timeFormatted,
          module: 'medications',
          actionUrl: '/dashboard/medications',
          completed: false,
        });
      });
    });

    // 2. Insulin Schedules
    const insulins = await InsulinSchedule.find({ userId, status: 'Active' });
    insulins.forEach((ins) => {
      tasks.push({
        id: `ins_${ins._id}`,
        type: 'INSULIN',
        title: `Inject ${ins.insulinName} (${ins.doseUnits} units)`,
        time: ins.injectionTime || '08:00 AM',
        module: 'insulin',
        actionUrl: '/dashboard/insulin',
        completed: false,
      });
    });

    // 3. Reminders (Blood Sugar, Water, Custom)
    const reminders = await Reminder.find({ userId });
    reminders.forEach((rem) => {
      let type = 'HEALTH';
      if (rem.reminderType === 'Blood Sugar') type = 'BLOOD_SUGAR';
      if (rem.reminderType === 'Medicine') type = 'MEDICATION';
      if (rem.reminderType === 'Insulin') type = 'INSULIN';
      if (rem.reminderType === 'Exercise') type = 'EXERCISE';
      if (rem.reminderType === 'Meals') type = 'DIET';

      tasks.push({
        id: `rem_${rem._id}`,
        type,
        title: rem.title,
        time: rem.time || '09:00 AM',
        module: rem.reminderType === 'Blood Sugar' ? 'blood-sugar' : 'reminders',
        actionUrl: rem.reminderType === 'Blood Sugar' ? '/dashboard/blood-sugar' : '/dashboard/reminders',
        completed: rem.status === 'Completed',
      });
    });

    // 4. Diet Plan Meals
    const activeDietPlan = await WeeklyDietPlan.findOne({ userId, status: 'Active' });
    if (activeDietPlan && activeDietPlan.dailyPlans) {
      const todayPlan = activeDietPlan.dailyPlans.find((p) => p.date === targetDate) || activeDietPlan.dailyPlans[0];
      if (todayPlan) {
        const mealKeys = [
          { key: 'breakfast', label: 'Breakfast', defaultTime: '09:00 AM' },
          { key: 'lunch', label: 'Lunch', defaultTime: '01:00 PM' },
          { key: 'dinner', label: 'Dinner', defaultTime: '08:00 PM' },
        ];
        mealKeys.forEach((m) => {
          if (todayPlan[m.key]) {
            tasks.push({
              id: `diet_${todayPlan[m.key].mealId || m.key}_${targetDate}`,
              type: 'DIET',
              title: `${m.label}: ${todayPlan[m.key].mealName}`,
              time: m.defaultTime,
              module: 'diet',
              actionUrl: '/dashboard/diet',
              completed: todayPlan[m.key].status === 'Completed',
            });
          }
        });
      }
    }

    // 5. Exercise Plan
    const activeExercisePlan = await WeeklyExercisePlan.findOne({ userId, status: 'Active' });
    if (activeExercisePlan && activeExercisePlan.dailyPlans) {
      const todayEx = activeExercisePlan.dailyPlans.find((p) => p.date === targetDate) || activeExercisePlan.dailyPlans[0];
      if (todayEx && !todayEx.isRestDay && todayEx.mainWorkout) {
        tasks.push({
          id: `ex_${todayEx.mainWorkout.exerciseId || 'workout'}_${targetDate}`,
          type: 'EXERCISE',
          title: `Exercise: ${todayEx.mainWorkout.exerciseName}`,
          time: '06:00 PM',
          module: 'exercise',
          actionUrl: '/dashboard/exercise',
          completed: todayEx.mainWorkout.status === 'Completed',
        });
      }
    }

    // Check notifications table for completed tasks today
    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    const completedNotifications = await Notification.find({
      userId,
      status: 'Completed',
      updatedAt: { $gte: startOfDay, $lte: endOfDay },
    });

    const completedRelatedIds = new Set(
      completedNotifications.map((n) => String(n.relatedId || n.metadata?.taskId || ''))
    );

    tasks.forEach((t) => {
      if (completedRelatedIds.has(t.id) || completedRelatedIds.has(t.id.split('_')[1])) {
        t.completed = true;
      }
    });

    // Calculate completion metrics
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.completed).length;
    const progressPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    return {
      date: targetDate,
      totalTasks,
      completedTasks,
      progressPct,
      formattedRatio: `${completedTasks}/${totalTasks}`,
      tasks,
    };
  }
}

module.exports = new NotificationService();
