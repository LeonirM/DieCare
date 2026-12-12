const cron = require('node-cron');
const reminderEngineService = require('../services/reminderEngine.service');

const initScheduler = () => {
  console.log('⏱️ Initializing Centralized Notification & Reminder Engine Scheduler...');

  // Run every minute
  cron.schedule('* * * * *', async () => {
    try {
      await reminderEngineService.processUpcomingReminders();
    } catch (error) {
      console.error('❌ Scheduler Execution Error:', error);
    }
  });

  console.log('✅ Cron Scheduler running (evaluating schedules every 60 seconds).');
};

module.exports = initScheduler;
