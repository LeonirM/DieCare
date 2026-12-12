const bloodSugarService = require('../services/bloodSugar.service');
const { sendSuccess, sendError } = require('../utils/response');

class BloodSugarController {
  async create(req, res, next) {
    try {
      const userId = req.user._id;
      const log = await bloodSugarService.createReading(userId, req.body);
      return sendSuccess(res, 'Blood sugar reading recorded successfully', { log }, 201);
    } catch (error) {
      next(error);
    }
  }

  async getAll(req, res, next) {
    try {
      const userId = req.user._id;
      const result = await bloodSugarService.getReadings(userId, req.query);
      return sendSuccess(res, 'Blood sugar readings retrieved', result);
    } catch (error) {
      next(error);
    }
  }

  async getById(req, res, next) {
    try {
      const userId = req.user._id;
      const log = await bloodSugarService.getReadingById(userId, req.params.id);
      if (!log) return sendError(res, 'Blood sugar reading not found', null, 404);
      return sendSuccess(res, 'Reading retrieved successfully', { log });
    } catch (error) {
      next(error);
    }
  }

  async update(req, res, next) {
    try {
      const userId = req.user._id;
      const log = await bloodSugarService.updateReading(userId, req.params.id, req.body);
      if (!log) return sendError(res, 'Blood sugar reading not found', null, 404);
      return sendSuccess(res, 'Reading updated successfully', { log });
    } catch (error) {
      next(error);
    }
  }

  async delete(req, res, next) {
    try {
      const userId = req.user._id;
      const log = await bloodSugarService.deleteReading(userId, req.params.id);
      if (!log) return sendError(res, 'Blood sugar reading not found', null, 404);
      return sendSuccess(res, 'Reading deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async getStatistics(req, res, next) {
    try {
      const userId = req.user._id;
      const stats = await bloodSugarService.getStatistics(userId);
      return sendSuccess(res, 'Statistics retrieved successfully', stats);
    } catch (error) {
      next(error);
    }
  }

  async getTrends(req, res, next) {
    try {
      const userId = req.user._id;
      const { days } = req.query;
      const trends = await bloodSugarService.getTrends(userId, days);
      return sendSuccess(res, 'Trends retrieved successfully', trends);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new BloodSugarController();
