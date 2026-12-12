const aiService = require('../services/ai.service');
const conversationService = require('../services/conversation.service');
const patientContextService = require('../services/patientContext.service');
const DietPlan = require('../models/DietPlan');
const AiRecommendation = require('../models/AiRecommendation');
const { sendSuccess } = require('../utils/response');

class AiController {
  async generateDiet(req, res, next) {
    try {
      const data = await aiService.generatePersonalizedDietAndCareEngine(req.user._id);
      return sendSuccess(res, 'Personalized AI diet and care plan generated', data);
    } catch (err) { next(err); }
  }

  async getTodayDiet(req, res, next) {
    try {
      const todayStr = new Date().toISOString().split('T')[0];
      let diet = await DietPlan.findOne({ userId: req.user._id, date: todayStr });

      if (!diet) {
        const generated = await aiService.generatePersonalizedDietAndCareEngine(req.user._id);
        diet = generated.dietPlan;
      }

      return sendSuccess(res, 'Today diet plan retrieved', { diet });
    } catch (err) { next(err); }
  }

  async getDietHistory(req, res, next) {
    try {
      const history = await DietPlan.find({ userId: req.user._id }).sort({ date: -1 }).limit(30);
      return sendSuccess(res, 'Diet history retrieved', { history });
    } catch (err) { next(err); }
  }

  async getRecommendations(req, res, next) {
    try {
      const todayStr = new Date().toISOString().split('T')[0];
      let rec = await AiRecommendation.findOne({ userId: req.user._id, date: todayStr });

      if (!rec) {
        const generated = await aiService.generatePersonalizedDietAndCareEngine(req.user._id);
        rec = generated.recommendations;
      }

      return sendSuccess(res, 'Recommendations retrieved', { recommendations: rec });
    } catch (err) { next(err); }
  }

  // --- AI HEALTH ASSISTANT CHATBOT ENDPOINTS ---

  async sendMessage(req, res, next) {
    try {
      const { chatId, message } = req.body;
      const result = await conversationService.sendMessage(req.user._id, chatId, message);
      return sendSuccess(res, 'AI Chat message processed successfully', result);
    } catch (err) { next(err); }
  }

  async getHistory(req, res, next) {
    try {
      const chats = await conversationService.getChatHistory(req.user._id);
      return sendSuccess(res, 'Chat history retrieved', { chats });
    } catch (err) { next(err); }
  }

  async getChatDetails(req, res, next) {
    try {
      const { id } = req.params;
      const data = await conversationService.getChatDetails(req.user._id, id);
      return sendSuccess(res, 'Chat conversation details retrieved', data);
    } catch (err) { next(err); }
  }

  async deleteChat(req, res, next) {
    try {
      const { id } = req.params;
      const result = await conversationService.deleteChat(req.user._id, id);
      return sendSuccess(res, 'Chat conversation deleted successfully', result);
    } catch (err) { next(err); }
  }

  async renameChat(req, res, next) {
    try {
      const { id } = req.params;
      const { title } = req.body;
      const chat = await conversationService.renameChat(req.user._id, id, title);
      return sendSuccess(res, 'Chat renamed successfully', { chat });
    } catch (err) { next(err); }
  }

  async getWeeklySummary(req, res, next) {
    try {
      const summary = await conversationService.generateWeeklySummary(req.user._id);
      return sendSuccess(res, 'Weekly health summary generated successfully', { summary });
    } catch (err) { next(err); }
  }

  async getDailyInsight(req, res, next) {
    try {
      const insight = await conversationService.generateDailyInsight(req.user._id);
      return sendSuccess(res, 'Daily health insight generated successfully', { insight });
    } catch (err) { next(err); }
  }

  async getPatientSnapshot(req, res, next) {
    try {
      const context = await patientContextService.getFullPatientContext(req.user._id);
      return sendSuccess(res, 'Patient snapshot retrieved', { context });
    } catch (err) { next(err); }
  }
}

module.exports = new AiController();
