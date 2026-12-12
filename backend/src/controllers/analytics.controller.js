const analyticsService = require('../services/analytics.service');
const { sendSuccess } = require('../utils/response');

class AnalyticsController {
  async getDashboardAnalytics(req, res, next) {
    try {
      const { period = 30 } = req.query;
      const data = await analyticsService.getDashboardAnalytics(req.user._id, period);
      return sendSuccess(res, 'Analytics retrieved successfully', data);
    } catch (err) { next(err); }
  }
}

module.exports = new AnalyticsController();
