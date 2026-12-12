const mongoose = require('mongoose');

const mealReplacementSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    weeklyPlanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'WeeklyDietPlan',
      required: true,
    },
    date: {
      type: String,
      required: true,
    },
    mealType: {
      type: String,
      required: true,
    },
    originalMeal: {
      type: Object,
      required: true,
    },
    updatedMeal: {
      type: Object,
      required: true,
    },
    reason: {
      type: String,
      default: 'Patient preference update',
    },
    replacedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('MealReplacement', mealReplacementSchema);
