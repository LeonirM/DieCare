const dietService = require('../services/diet.service');
const { sendSuccess, sendError } = require('../utils/response');

class DietController {
  async saveQuestionnaire(req, res, next) {
    try {
      const questionnaire = await dietService.saveQuestionnaire(req.user._id, req.body);
      return sendSuccess(res, 'Diet questionnaire saved successfully', { questionnaire }, 201);
    } catch (error) {
      next(error);
    }
  }

  async getQuestionnaire(req, res, next) {
    try {
      const questionnaire = await dietService.getQuestionnaire(req.user._id);
      return sendSuccess(res, 'Diet questionnaire retrieved', { questionnaire });
    } catch (error) {
      next(error);
    }
  }

  async generateWeeklyPlan(req, res, next) {
    try {
      const result = await dietService.generateWeeklyDietPlan(req.user._id);
      return sendSuccess(res, '7-Day AI Weekly Diet Plan generated successfully', result, 201);
    } catch (error) {
      next(error);
    }
  }

  async getCurrentWeek(req, res, next) {
    try {
      const weeklyPlan = await dietService.getCurrentWeekPlan(req.user._id);
      return sendSuccess(res, 'Current weekly diet plan retrieved', { weeklyPlan });
    } catch (error) {
      next(error);
    }
  }

  async getDayPlan(req, res, next) {
    try {
      const { date } = req.params;
      const data = await dietService.getDayDiet(req.user._id, date);
      return sendSuccess(res, `Diet plan retrieved for ${date}`, data);
    } catch (error) {
      next(error);
    }
  }

  async editMeal(req, res, next) {
    try {
      const result = await dietService.editMeal(req.user._id, req.body);
      return sendSuccess(res, 'Meal updated successfully', result);
    } catch (error) {
      next(error);
    }
  }

  async replaceMeal(req, res, next) {
    try {
      const result = await dietService.replaceSingleMealAI(req.user._id, req.body);
      return sendSuccess(res, 'Single meal AI replacement generated successfully', result);
    } catch (error) {
      next(error);
    }
  }

  async completeMeal(req, res, next) {
    try {
      const result = await dietService.completeMeal(req.user._id, req.body);
      return sendSuccess(res, `Meal marked as ${req.body.status}`, result);
    } catch (error) {
      next(error);
    }
  }

  async getShoppingList(req, res, next) {
    try {
      const shoppingList = await dietService.getShoppingList(req.user._id);
      return sendSuccess(res, 'Shopping list retrieved', { shoppingList });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new DietController();
