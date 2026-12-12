const mongoose = require('mongoose');

const mealItemSchema = new mongoose.Schema(
  {
    mealId: { type: String, required: true },
    mealName: { type: String, required: true },
    ingredients: { type: [String], default: [] },
    servingSize: { type: String, default: '1 Serving' },
    calories: { type: Number, default: 0 },
    protein: { type: Number, default: 0 },
    carbohydrates: { type: Number, default: 0 },
    fat: { type: Number, default: 0 },
    fiber: { type: Number, default: 0 },
    estimatedGlycemicImpact: {
      type: String,
      enum: ['Low', 'Medium', 'High'],
      default: 'Low',
    },
    preparationTime: { type: String, default: '15 Mins' },
    reasonRecommended: { type: String, default: 'Diabetes friendly low GI option' },
    healthyAlternative: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Not Started', 'Completed', 'Skipped'],
      default: 'Not Started',
    },
  },
  { _id: false }
);

const dailyPlanSchema = new mongoose.Schema(
  {
    date: { type: String, required: true }, // e.g. "2026-08-05"
    dayName: { type: String, required: true }, // e.g. "Wednesday"
    breakfast: { type: mealItemSchema, required: true },
    morningSnack: { type: mealItemSchema, required: true },
    lunch: { type: mealItemSchema, required: true },
    eveningSnack: { type: mealItemSchema, required: true },
    dinner: { type: mealItemSchema, required: true },
    bedtimeSnack: { type: mealItemSchema, required: true },
    nutritionSummary: {
      calories: { type: Number, default: 0 },
      protein: { type: Number, default: 0 },
      carbs: { type: Number, default: 0 },
      fat: { type: Number, default: 0 },
      fiber: { type: Number, default: 0 },
      waterGoal: { type: Number, default: 2.5 },
    },
  },
  { _id: false }
);

const weeklyDietPlanSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    weekStartDate: { type: String, required: true },
    weekEndDate: { type: String, required: true },
    status: {
      type: String,
      enum: ['Active', 'Archived'],
      default: 'Active',
    },
    dailyPlans: {
      type: [dailyPlanSchema],
      required: true,
    },
    weeklySummary: {
      avgCalories: { type: Number, default: 0 },
      avgProtein: { type: Number, default: 0 },
      avgCarbs: { type: Number, default: 0 },
      avgFat: { type: Number, default: 0 },
      avgFiber: { type: Number, default: 0 },
      expectedWeightProgress: { type: String, default: 'Maintain current healthy weight' },
      expectedSugarControl: { type: String, default: 'Stable fasting and post-meal glucose' },
    },
    shoppingList: {
      vegetables: [{ name: String, quantity: String }],
      fruits: [{ name: String, quantity: String }],
      grains: [{ name: String, quantity: String }],
      protein: [{ name: String, quantity: String }],
      dairy: [{ name: String, quantity: String }],
      spices: [{ name: String, quantity: String }],
      other: [{ name: String, quantity: String }],
    },
    recommendations: {
      foodsToAvoid: { type: [String], default: [] },
      foodsToEatMore: { type: [String], default: [] },
      hydrationTips: { type: [String], default: [] },
      exerciseSuggestions: { type: [String], default: [] },
      mealTimingAdvice: { type: [String], default: [] },
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('WeeklyDietPlan', weeklyDietPlanSchema);
