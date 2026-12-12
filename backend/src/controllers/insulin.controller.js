const insulinService = require('../services/insulin.service');
const { sendSuccess, sendError } = require('../utils/response');

class InsulinController {
  async create(req, res, next) {
    try {
      const schedule = await insulinService.createInsulinSchedule(req.user._id, req.body);
      return sendSuccess(res, 'Insulin schedule created', { insulinSchedule: schedule }, 201);
    } catch (err) { next(err); }
  }

  async getAll(req, res, next) {
    try {
      const { status } = req.query;
      const schedules = await insulinService.getInsulinSchedules(req.user._id, status);
      return sendSuccess(res, 'Insulin schedules retrieved', { insulinSchedules: schedules });
    } catch (err) { next(err); }
  }

  async update(req, res, next) {
    try {
      const schedule = await insulinService.updateInsulinSchedule(req.user._id, req.params.id, req.body);
      if (!schedule) return sendError(res, 'Insulin schedule not found', null, 404);
      return sendSuccess(res, 'Insulin schedule updated', { insulinSchedule: schedule });
    } catch (err) { next(err); }
  }

  async delete(req, res, next) {
    try {
      const schedule = await insulinService.deleteInsulinSchedule(req.user._id, req.params.id);
      if (!schedule) return sendError(res, 'Insulin schedule not found', null, 404);
      return sendSuccess(res, 'Insulin schedule deleted');
    } catch (err) { next(err); }
  }

  async logDose(req, res, next) {
    try {
      const log = await insulinService.logDose(req.user._id, req.body);
      return sendSuccess(res, 'Insulin dose logged', { log }, 201);
    } catch (err) { next(err); }
  }

  async getHistory(req, res, next) {
    try {
      const history = await insulinService.getHistory(req.user._id);
      return sendSuccess(res, 'Insulin history retrieved', history);
    } catch (err) { next(err); }
  }
}

module.exports = new InsulinController();
