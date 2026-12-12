const BloodSugarLog = require('../models/BloodSugarLog');
const WaterLog = require('../models/WaterLog');
const WeightLog = require('../models/WeightLog');
const MealLog = require('../models/MealLog');
const ExerciseLog = require('../models/ExerciseLog');
const MedicationLog = require('../models/MedicationLog');
const InsulinLog = require('../models/InsulinLog');

const { sendSuccess, sendError } = require('../utils/response');

class LogsController {
  // Blood Sugar CRUD
  async createBloodSugar(req, res, next) {
    try {
      const log = await BloodSugarLog.create({ ...req.body, userId: req.user._id });
      return sendSuccess(res, 'Blood sugar logged successfully', { log }, 201);
    } catch (err) { next(err); }
  }
  async getBloodSugar(req, res, next) {
    try {
      const logs = await BloodSugarLog.find({ userId: req.user._id }).sort({ recordedAt: -1 }).limit(100);
      return sendSuccess(res, 'Blood sugar logs retrieved', { logs });
    } catch (err) { next(err); }
  }

  // Water CRUD
  async createWater(req, res, next) {
    try {
      const log = await WaterLog.create({ ...req.body, userId: req.user._id });
      return sendSuccess(res, 'Water intake logged', { log }, 201);
    } catch (err) { next(err); }
  }
  async getWater(req, res, next) {
    try {
      const logs = await WaterLog.find({ userId: req.user._id }).sort({ recordedAt: -1 }).limit(100);
      return sendSuccess(res, 'Water logs retrieved', { logs });
    } catch (err) { next(err); }
  }

  // Weight CRUD
  async createWeight(req, res, next) {
    try {
      const log = await WeightLog.create({ ...req.body, userId: req.user._id });
      return sendSuccess(res, 'Weight logged successfully', { log }, 201);
    } catch (err) { next(err); }
  }
  async getWeight(req, res, next) {
    try {
      const logs = await WeightLog.find({ userId: req.user._id }).sort({ recordedAt: -1 }).limit(100);
      return sendSuccess(res, 'Weight logs retrieved', { logs });
    } catch (err) { next(err); }
  }
  async updateWeight(req, res, next) {
    try {
      const log = await WeightLog.findOneAndUpdate(
        { _id: req.params.id, userId: req.user._id },
        { $set: req.body },
        { new: true, runValidators: true }
      );
      if (!log) return sendError(res, 'Weight log not found', null, 404);
      return sendSuccess(res, 'Weight updated', { log });
    } catch (err) { next(err); }
  }
  async deleteWeight(req, res, next) {
    try {
      const log = await WeightLog.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
      if (!log) return sendError(res, 'Weight log not found', null, 404);
      return sendSuccess(res, 'Weight log deleted');
    } catch (err) { next(err); }
  }

  // Meals CRUD
  async createMeal(req, res, next) {
    try {
      const log = await MealLog.create({ ...req.body, userId: req.user._id });
      return sendSuccess(res, 'Meal logged successfully', { log }, 201);
    } catch (err) { next(err); }
  }
  async getMeals(req, res, next) {
    try {
      const logs = await MealLog.find({ userId: req.user._id }).sort({ recordedAt: -1 }).limit(100);
      return sendSuccess(res, 'Meal logs retrieved', { logs });
    } catch (err) { next(err); }
  }

  // Exercise CRUD
  async createExercise(req, res, next) {
    try {
      const log = await ExerciseLog.create({ ...req.body, userId: req.user._id });
      return sendSuccess(res, 'Exercise logged successfully', { log }, 201);
    } catch (err) { next(err); }
  }
  async getExercise(req, res, next) {
    try {
      const logs = await ExerciseLog.find({ userId: req.user._id }).sort({ recordedAt: -1 }).limit(100);
      return sendSuccess(res, 'Exercise logs retrieved', { logs });
    } catch (err) { next(err); }
  }

  // Medication CRUD
  async createMedication(req, res, next) {
    try {
      const log = await MedicationLog.create({ ...req.body, userId: req.user._id });
      return sendSuccess(res, 'Medication logged', { log }, 201);
    } catch (err) { next(err); }
  }
  async getMedication(req, res, next) {
    try {
      const logs = await MedicationLog.find({ userId: req.user._id }).sort({ recordedAt: -1 }).limit(100);
      return sendSuccess(res, 'Medication logs retrieved', { logs });
    } catch (err) { next(err); }
  }

  // Insulin CRUD
  async createInsulin(req, res, next) {
    try {
      const log = await InsulinLog.create({ ...req.body, userId: req.user._id });
      return sendSuccess(res, 'Insulin dosage logged', { log }, 201);
    } catch (err) { next(err); }
  }
  async getInsulin(req, res, next) {
    try {
      const logs = await InsulinLog.find({ userId: req.user._id }).sort({ recordedAt: -1 }).limit(100);
      return sendSuccess(res, 'Insulin logs retrieved', { logs });
    } catch (err) { next(err); }
  }
}

module.exports = new LogsController();
