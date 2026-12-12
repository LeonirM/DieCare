const mongoose = require('mongoose');

const mealLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    date: {
      type: String, // e.g. "2026-08-05"
      required: true,
    },
    mealType: {
      type: String, // e.g. "breakfast", "lunch"
      required: true,
    },
    mealId: {
      type: String,
      required: true,
    },
    mealName: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['Not Started', 'Completed', 'Skipped'],
      default: 'Completed',
    },
    completedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('MealLog', mealLogSchema);
