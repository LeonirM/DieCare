const mongoose = require('mongoose');

const mealItemSchema = new mongoose.Schema({
  food: { type: String, required: true },
  portion: { type: String, default: '1 Serving' },
  calories: { type: Number, default: 0 },
  protein: { type: Number, default: 0 },
  carbohydrates: { type: Number, default: 0 },
  fat: { type: Number, default: 0 },
  fiber: { type: Number, default: 0 },
  water: { type: String, default: '250ml' },
  reason: { type: String, default: '' },
  healthyAlternative: { type: String, default: '' },
});

const dietPlanSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    date: {
      type: String, // YYYY-MM-DD
      required: true,
      index: true,
    },
    meals: {
      breakfast: mealItemSchema,
      midMorningSnack: mealItemSchema,
      lunch: mealItemSchema,
      eveningSnack: mealItemSchema,
      dinner: mealItemSchema,
      bedtimeSnack: mealItemSchema,
    },
    nutritionSummary: {
      totalCalories: { type: Number, default: 1500 },
      totalProtein: { type: Number, default: 75 },
      totalCarbs: { type: Number, default: 160 },
      totalFat: { type: Number, default: 50 },
      totalFiber: { type: Number, default: 30 },
      waterGoalMl: { type: Number, default: 2500 },
    },
    dietPreference: {
      cuisine: { type: String, default: 'Indian' },
      vegetarianType: { type: String, default: 'Vegetarian' },
      allergies: { type: String, default: 'None' },
      budget: { type: String, default: 'Medium' },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('DietPlan', dietPlanSchema);
