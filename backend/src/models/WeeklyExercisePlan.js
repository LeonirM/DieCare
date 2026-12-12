const mongoose = require('mongoose');

const exerciseItemSchema = new mongoose.Schema(
  {
    exerciseId: { type: String, required: true },
    exerciseName: { type: String, required: true },
    durationMins: { type: Number, default: 10 },
    sets: { type: Number, default: 1 },
    repetitionRange: { type: String, default: '10-12 reps' },
    difficulty: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
    caloriesBurned: { type: Number, default: 45 },
    benefits: { type: String, default: 'Improves insulin sensitivity and muscle glucose uptake.' },
    instructions: [{ type: String }],
    safetyPrecautions: [{ type: String }],
    targetBodyArea: { type: String, default: 'Full Body' },
    suitableForDiabetes: { type: Boolean, default: true },
    status: { type: String, enum: ['Pending', 'Completed', 'Skipped'], default: 'Pending' },
  },
  { _id: false }
);

const dailyExercisePlanSchema = new mongoose.Schema(
  {
    date: { type: String, required: true },
    dayName: { type: String, required: true },
    isRestDay: { type: Boolean, default: false },
    warmup: { type: exerciseItemSchema, required: true },
    mainWorkout: { type: exerciseItemSchema, required: true },
    walkingGoal: { type: exerciseItemSchema, required: true },
    stretching: { type: exerciseItemSchema, required: true },
    cooldown: { type: exerciseItemSchema, required: true },
    dailyTips: [{ type: String }],
    completionPct: { type: Number, default: 0 },
  },
  { _id: false }
);

const weeklyExercisePlanSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    weekStartDate: { type: String, required: true },
    weekEndDate: { type: String, required: true },
    status: {
      type: String,
      enum: ['Active', 'Archived'],
      default: 'Active',
      index: true,
    },
    dailyPlans: [dailyExercisePlanSchema],
    weeklySummary: {
      totalCaloriesBurned: { type: Number, default: 750 },
      totalActiveMins: { type: Number, default: 180 },
      expectedHbA1cImpact: { type: String, default: 'Supports 0.3-0.5% HbA1c reduction over 12 weeks' },
      glycemicSafetyNotes: { type: String, default: 'Hydrate well; test blood glucose before and after workouts.' },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('WeeklyExercisePlan', weeklyExercisePlanSchema);
