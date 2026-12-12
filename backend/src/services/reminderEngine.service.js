const Medication = require('../models/Medication');
const InsulinSchedule = require('../models/InsulinSchedule');
const Reminder = require('../models/Reminder');
const WeeklyDietPlan = require('../models/WeeklyDietPlan');
const WeeklyExercisePlan = require('../models/WeeklyExercisePlan');
const Notification = require('../models/Notification');
const User = require('../models/User');
const notificationService = require('./notification.service');

class ReminderEngineService {
  /**
   * Main processor run by cron job every minute
   */
  async processUpcomingReminders() {
    try {
      // Fetch all users
      const users = await User.find({}).select('_id');
      const now = new Date();

      for (const user of users) {
        const userId = user._id;
        const prefs = await notificationService.getUserPreferences(userId);
        const userTimezone = prefs.timezone || 'Asia/Kolkata';

        // Parse user local time
        const localTimeString = now.toLocaleTimeString('en-US', {
          timeZone: userTimezone,
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        }); // e.g. "08:00 AM"

        const localDateString = now.toLocaleDateString('en-CA', {
          timeZone: userTimezone,
        }); // e.g. "2026-08-09"

        const [currentTimeNoSec, ampm] = localTimeString.split(' ');
        const [currHour, currMin] = currentTimeNoSec.split(':');
        const currentTotalMinutes = parseInt(currHour) % 12 * 60 + parseInt(currMin) + (ampm === 'PM' ? 720 : 0);

        // 1. Process Medication Reminders
        await this.checkMedicationReminders(userId, localDateString, localTimeString, currentTotalMinutes);

        // 2. Process Insulin Reminders
        await this.checkInsulinReminders(userId, localDateString, localTimeString, currentTotalMinutes);

        // 3. Process Custom Reminders
        await this.checkCustomReminders(userId, localDateString, localTimeString, currentTotalMinutes);

        // 4. Process Diet Reminders
        await this.checkDietReminders(userId, localDateString, localTimeString, currentTotalMinutes);

        // 5. Process Exercise Reminders
        await this.checkExerciseReminders(userId, localDateString, localTimeString, currentTotalMinutes);
      }

      // Check for missed reminders overdue past 30 minute grace period
      await this.processMissedReminders();
    } catch (error) {
      console.error('❌ ReminderEngine Process Error:', error);
    }
  }

  /**
   * Helper to parse time string like "08:00 AM" into minutes from midnight
   */
  parseTimeToMinutes(timeStr) {
    if (!timeStr) return -1;
    const cleaned = timeStr.trim();
    if (cleaned === 'Morning') return 8 * 60; // 08:00 AM
    if (cleaned === 'Afternoon') return 13 * 60; // 01:00 PM
    if (cleaned === 'Evening') return 18 * 60; // 06:00 PM
    if (cleaned === 'Night') return 21 * 60; // 09:00 PM

    const match = cleaned.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
    if (!match) return -1;
    let hour = parseInt(match[1], 10);
    const min = parseInt(match[2], 10);
    const period = match[3] ? match[3].toUpperCase() : null;

    if (period === 'PM' && hour < 12) hour += 12;
    if (period === 'AM' && hour === 12) hour = 0;

    return hour * 60 + min;
  }

  /**
   * Idempotency Check: Ensures only ONE notification record per scheduled occurrence
   */
  async notificationExists(userId, type, relatedId, scheduledKey) {
    const existing = await Notification.findOne({
      userId,
      type,
      relatedId,
      'metadata.scheduledKey': scheduledKey,
    });
    return !!existing;
  }

  /**
   * Medication Reminders
   */
  async checkMedicationReminders(userId, localDateStr, localTimeStr, currentTotalMins) {
    const medications = await Medication.find({ userId, status: 'Active' });

    for (const med of medications) {
      const times = med.times && med.times.length > 0 ? med.times : ['Morning'];
      for (const t of times) {
        const medMins = this.parseTimeToMinutes(t);
        if (medMins < 0) continue;

        // Trigger if current time matches schedule within 2 minute window
        if (Math.abs(currentTotalMins - medMins) <= 2) {
          const scheduledKey = `MED_${med._id}_${localDateStr}_${t}`;
          const exists = await this.notificationExists(userId, 'MEDICATION', med._id, scheduledKey);

          if (!exists) {
            await notificationService.createNotification({
              userId,
              type: 'MEDICATION',
              title: '💊 Medication Reminder',
              message: `It's time to take ${med.medicineName} (${med.dosage} ${med.unit || ''}).`,
              module: 'medication',
              priority: 'high',
              scheduledFor: new Date(),
              relatedId: med._id,
              actionUrl: '/dashboard/medications',
              metadata: {
                scheduledKey,
                medicineName: med.medicineName,
                dosage: med.dosage,
                foodTiming: med.foodTiming,
                scheduledTime: t,
              },
            });
          }
        }
      }
    }
  }

  /**
   * Insulin Reminders
   */
  async checkInsulinReminders(userId, localDateStr, localTimeStr, currentTotalMins) {
    const insulins = await InsulinSchedule.find({ userId, status: 'Active' });

    for (const ins of insulins) {
      const insMins = this.parseTimeToMinutes(ins.injectionTime);
      if (insMins < 0) continue;

      if (Math.abs(currentTotalMins - insMins) <= 2) {
        const scheduledKey = `INS_${ins._id}_${localDateStr}_${ins.injectionTime}`;
        const exists = await this.notificationExists(userId, 'INSULIN', ins._id, scheduledKey);

        if (!exists) {
          await notificationService.createNotification({
            userId,
            type: 'INSULIN',
            title: '💉 Insulin Reminder',
            message: `Your scheduled insulin dose of ${ins.insulinName} (${ins.doseUnits} units) is due now.`,
            module: 'insulin',
            priority: 'urgent',
            scheduledFor: new Date(),
            relatedId: ins._id,
            actionUrl: '/dashboard/insulin',
            metadata: {
              scheduledKey,
              insulinName: ins.insulinName,
              doseUnits: ins.doseUnits,
              injectionSite: ins.injectionSite,
              scheduledTime: ins.injectionTime,
            },
          });
        }
      }
    }
  }

  /**
   * Custom Reminders (Blood Sugar, Water, Custom)
   */
  async checkCustomReminders(userId, localDateStr, localTimeStr, currentTotalMins) {
    const reminders = await Reminder.find({ userId, status: { $ne: 'Skipped' } });

    for (const rem of reminders) {
      const remMins = this.parseTimeToMinutes(rem.time);
      if (remMins < 0) continue;

      if (Math.abs(currentTotalMins - remMins) <= 2) {
        let notifType = 'HEALTH';
        let notifIcon = '🔔';
        let actionUrl = '/dashboard/reminders';

        if (rem.reminderType === 'Blood Sugar') {
          notifType = 'BLOOD_SUGAR';
          notifIcon = '🩸';
          actionUrl = '/dashboard/blood-sugar';
        } else if (rem.reminderType === 'Medicine') {
          notifType = 'MEDICATION';
          notifIcon = '💊';
          actionUrl = '/dashboard/medications';
        } else if (rem.reminderType === 'Insulin') {
          notifType = 'INSULIN';
          notifIcon = '💉';
          actionUrl = '/dashboard/insulin';
        } else if (rem.reminderType === 'Exercise') {
          notifType = 'EXERCISE';
          notifIcon = '🏃';
          actionUrl = '/dashboard/exercise';
        } else if (rem.reminderType === 'Meals') {
          notifType = 'DIET';
          notifIcon = '🍽️';
          actionUrl = '/dashboard/diet';
        }

        const scheduledKey = `REM_${rem._id}_${localDateStr}_${rem.time}`;
        const exists = await this.notificationExists(userId, notifType, rem._id, scheduledKey);

        if (!exists) {
          await notificationService.createNotification({
            userId,
            type: notifType,
            title: `${notifIcon} ${rem.title || rem.reminderType + ' Reminder'}`,
            message: `It's time for your ${rem.reminderType} reminder: ${rem.title}`,
            module: rem.reminderType === 'Blood Sugar' ? 'blood-sugar' : 'reminders',
            priority: 'normal',
            scheduledFor: new Date(),
            relatedId: rem._id,
            actionUrl,
            metadata: {
              scheduledKey,
              reminderType: rem.reminderType,
              scheduledTime: rem.time,
            },
          });
        }
      }
    }
  }

  /**
   * Diet Reminders (Meal Times)
   */
  async checkDietReminders(userId, localDateStr, localTimeStr, currentTotalMins) {
    const activeDietPlan = await WeeklyDietPlan.findOne({ userId, status: 'Active' });
    if (!activeDietPlan || !activeDietPlan.dailyPlans) return;

    const todayPlan = activeDietPlan.dailyPlans.find((p) => p.date === localDateStr) || activeDietPlan.dailyPlans[0];
    if (!todayPlan) return;

    const meals = [
      { key: 'breakfast', name: 'Breakfast', time: '08:30 AM', mins: 8 * 60 + 30 },
      { key: 'lunch', name: 'Lunch', time: '01:00 PM', mins: 13 * 60 },
      { key: 'dinner', name: 'Dinner', time: '08:00 PM', mins: 20 * 60 },
    ];

    for (const m of meals) {
      if (Math.abs(currentTotalMins - m.mins) <= 2) {
        const mealObj = todayPlan[m.key];
        const mealName = mealObj?.mealName || m.name;
        const scheduledKey = `DIET_${activeDietPlan._id}_${localDateStr}_${m.key}`;
        const exists = await this.notificationExists(userId, 'DIET', activeDietPlan._id, scheduledKey);

        if (!exists) {
          await notificationService.createNotification({
            userId,
            type: 'DIET',
            title: '🍽️ Meal Reminder',
            message: `Your ${m.name} (${mealName}) is scheduled now.`,
            module: 'diet',
            priority: 'normal',
            scheduledFor: new Date(),
            relatedId: activeDietPlan._id,
            actionUrl: '/dashboard/diet',
            metadata: {
              scheduledKey,
              mealType: m.key,
              mealName,
              scheduledTime: m.time,
            },
          });
        }
      }
    }
  }

  /**
   * Exercise Reminders
   */
  async checkExerciseReminders(userId, localDateStr, localTimeStr, currentTotalMins) {
    const activeExercisePlan = await WeeklyExercisePlan.findOne({ userId, status: 'Active' });
    if (!activeExercisePlan || !activeExercisePlan.dailyPlans) return;

    const todayEx = activeExercisePlan.dailyPlans.find((p) => p.date === localDateStr) || activeExercisePlan.dailyPlans[0];
    if (!todayEx || todayEx.isRestDay || !todayEx.mainWorkout) return;

    const exerciseMins = 18 * 60; // 06:00 PM default exercise time
    if (Math.abs(currentTotalMins - exerciseMins) <= 2) {
      const workoutName = todayEx.mainWorkout.exerciseName || 'Daily Workout';
      const scheduledKey = `EX_${activeExercisePlan._id}_${localDateStr}_workout`;
      const exists = await this.notificationExists(userId, 'EXERCISE', activeExercisePlan._id, scheduledKey);

      if (!exists) {
        await notificationService.createNotification({
          userId,
          type: 'EXERCISE',
          title: '🏃 Exercise Reminder',
          message: `Your scheduled exercise session (${workoutName}) starts now.`,
          module: 'exercise',
          priority: 'normal',
          scheduledFor: new Date(),
          relatedId: activeExercisePlan._id,
          actionUrl: '/dashboard/exercise',
          metadata: {
            scheduledKey,
            exerciseName: workoutName,
            durationMins: todayEx.mainWorkout.durationMins,
            scheduledTime: '06:00 PM',
          },
        });
      }
    }
  }

  /**
   * Missed Reminders Processor (30 minute grace period)
   */
  async processMissedReminders() {
    const GRACE_PERIOD_MS = 30 * 60 * 1000;
    const cutoffTime = new Date(Date.now() - GRACE_PERIOD_MS);

    // Find notifications sent over 30 minutes ago that are still pending/sent and not read/completed/missed
    const overdueNotifs = await Notification.find({
      status: { $in: ['Pending', 'Sent'] },
      createdAt: { $lt: cutoffTime },
      'metadata.missedAlertSent': { $ne: true },
    });

    for (const notif of overdueNotifs) {
      notif.status = 'Missed';
      notif.metadata = { ...notif.metadata, missedAlertSent: true };
      await notif.save();

      // Dispatch Missed Reminder Notification
      const typeLabel = notif.type.replace('_', ' ');
      await notificationService.createNotification({
        userId: notif.userId,
        type: notif.type,
        title: `⚠️ Missed ${typeLabel} Reminder`,
        message: `You haven't marked your ${notif.title} scheduled for ${notif.metadata?.scheduledTime || 'earlier'} as completed.`,
        module: notif.module,
        priority: 'high',
        scheduledFor: new Date(),
        relatedId: notif.relatedId,
        actionUrl: notif.actionUrl,
        metadata: {
          originalNotificationId: String(notif._id),
          isMissedAlert: true,
        },
      });
    }
  }
}

module.exports = new ReminderEngineService();
