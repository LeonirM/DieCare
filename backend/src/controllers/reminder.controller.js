const reminderService = require('../services/reminder.service');
const { sendSuccess, sendError } = require('../utils/response');

class ReminderController {
  async create(req, res, next) {
    try {
      const reminder = await reminderService.createReminder(req.user._id, req.body);
      return sendSuccess(res, 'Reminder created', { reminder }, 201);
    } catch (err) { next(err); }
  }

  async getAll(req, res, next) {
    try {
      const reminders = await reminderService.getReminders(req.user._id);
      return sendSuccess(res, 'Reminders retrieved', { reminders });
    } catch (err) { next(err); }
  }

  async update(req, res, next) {
    try {
      const reminder = await reminderService.updateReminder(req.user._id, req.params.id, req.body);
      if (!reminder) return sendError(res, 'Reminder not found', null, 404);
      return sendSuccess(res, 'Reminder updated', { reminder });
    } catch (err) { next(err); }
  }

  async delete(req, res, next) {
    try {
      const reminder = await reminderService.deleteReminder(req.user._id, req.params.id);
      if (!reminder) return sendError(res, 'Reminder not found', null, 404);
      return sendSuccess(res, 'Reminder deleted');
    } catch (err) { next(err); }
  }

  async getTimeline(req, res, next) {
    try {
      const data = await reminderService.getTimeline(req.user._id);
      return sendSuccess(res, 'Health timeline retrieved', data);
    } catch (err) { next(err); }
  }
}

module.exports = new ReminderController();
