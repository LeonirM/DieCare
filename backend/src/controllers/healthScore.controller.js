const HealthScore = require('../models/HealthScore');
const aiService = require('../services/ai.service');
const { sendSuccess } = require('../utils/response');

class HealthScoreController {
  async getHealthScore(req, res, next) {
    try {
      const todayStr = new Date().toISOString().split('T')[0];
      let scoreDoc = await HealthScore.findOne({ userId: req.user._id, date: todayStr });

      if (!scoreDoc) {
        const generated = await aiService.generatePersonalizedDietAndCareEngine(req.user._id);
        scoreDoc = generated.healthScore;
      }

      // Also fetch score history for trend chart
      const history = await HealthScore.find({ userId: req.user._id }).sort({ date: 1 }).limit(14);

      return sendSuccess(res, 'Health score retrieved', {
        healthScore: scoreDoc,
        history,
      });
    } catch (err) { next(err); }
  }
}

module.exports = new HealthScoreController();
