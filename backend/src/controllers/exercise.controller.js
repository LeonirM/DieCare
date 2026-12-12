const exerciseService = require('../services/exercise.service');

class ExerciseController {
  async getQuestionnaire(req, res, next) {
    try {
      const questionnaire = await exerciseService.getQuestionnaire(req.user._id);
      res.status(200).json({ success: true, data: questionnaire });
    } catch (err) {
      next(err);
    }
  }

  async saveQuestionnaire(req, res, next) {
    try {
      const updated = await exerciseService.saveQuestionnaire(req.user._id, req.body);
      res.status(200).json({ success: true, data: updated });
    } catch (err) {
      next(err);
    }
  }

  async getCurrentWeek(req, res, next) {
    try {
      const weeklyPlan = await exerciseService.getCurrentWeekPlan(req.user._id);
      res.status(200).json({ success: true, data: weeklyPlan });
    } catch (err) {
      next(err);
    }
  }

  async getDayPlan(req, res, next) {
    try {
      const { date } = req.params;
      const weeklyPlan = await exerciseService.getCurrentWeekPlan(req.user._id);
      const dayPlan = weeklyPlan.dailyPlans.find((d) => d.date === date) || weeklyPlan.dailyPlans[0];
      res.status(200).json({ success: true, data: dayPlan });
    } catch (err) {
      next(err);
    }
  }

  async generatePlan(req, res, next) {
    try {
      const newPlan = await exerciseService.generateWeeklyExercisePlan(req.user._id);
      res.status(200).json({ success: true, message: 'Exercise plan generated successfully', data: newPlan });
    } catch (err) {
      next(err);
    }
  }

  async completeExercise(req, res, next) {
    try {
      const { date, slotName, status } = req.body;
      const updatedPlan = await exerciseService.completeExercise(req.user._id, date, slotName, status || 'Completed');
      res.status(200).json({ success: true, message: 'Exercise updated', data: updatedPlan });
    } catch (err) {
      next(err);
    }
  }

  async skipExercise(req, res, next) {
    try {
      const { date, slotName } = req.body;
      const updatedPlan = await exerciseService.completeExercise(req.user._id, date, slotName, 'Skipped');
      res.status(200).json({ success: true, message: 'Exercise skipped', data: updatedPlan });
    } catch (err) {
      next(err);
    }
  }

  async getProgress(req, res, next) {
    try {
      const progress = await exerciseService.getProgressStats(req.user._id);
      res.status(200).json({ success: true, data: progress });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new ExerciseController();
