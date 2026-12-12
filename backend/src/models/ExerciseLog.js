const mongoose = require('mongoose');

const exerciseLogSchema = new mongoose.Schema(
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
    exerciseSlot: {
      type: String, // warmup / mainWorkout / walkingGoal / stretching / cooldown
      required: true,
    },
    exerciseName: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['Completed', 'Skipped'],
      required: true,
    },
    caloriesBurned: {
      type: Number,
      default: 0,
    },
    durationMins: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ExerciseLog', exerciseLogSchema);
