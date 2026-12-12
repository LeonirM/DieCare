const dashboardService = require('../services/dashboard.service');
const { sendSuccess } = require('../utils/response');

class DashboardController {
  async getSummary(req, res, next) {
    try {
      const userId = req.user._id;
      const data = await dashboardService.getDashboardSummary(userId);
      return sendSuccess(res, 'Dashboard summary retrieved successfully', data);
    } catch (error) {
      next(error);
    }
  }

  async getBloodSugarSummary(req, res, next) {
    try {
      const userId = req.user._id;
      const { days } = req.query;
      const data = await dashboardService.getBloodSugarSummary(userId, days);
      return sendSuccess(res, 'Blood sugar summary retrieved', data);
    } catch (error) {
      next(error);
    }
  }

  async search(req, res, next) {
    try {
      const userId = req.user._id;
      const { q } = req.query;
      const data = await dashboardService.searchAllLogs(userId, q);
      return sendSuccess(res, 'Search completed', data);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new DashboardController();
