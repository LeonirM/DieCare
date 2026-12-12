const mongoose = require('mongoose');

const fitnessGoalSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    stepsGoal: {
      type: Number,
      default: 10000,
      min: 1000,
      max: 100000,
    },
    activeMinutesGoal: {
      type: Number,
      default: 30,
      min: 5,
      max: 300,
    },
    distanceGoal: {
      type: Number, // in km
      default: 5.0,
      min: 0.5,
      max: 100,
    },
    caloriesGoal: {
      type: Number, // in kcal
      default: 500,
      min: 50,
      max: 10000,
    },
    sleepGoal: {
      type: Number, // in hours
      default: 8.0,
      min: 4,
      max: 14,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('FitnessGoal', fitnessGoalSchema);
