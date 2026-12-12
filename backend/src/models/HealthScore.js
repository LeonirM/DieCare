const mongoose = require('mongoose');

const healthScoreSchema = new mongoose.Schema(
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
    score: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    reason: {
      type: String,
      default: '',
    },
    areasToImprove: [
      { type: String },
    ],
    breakdown: {
      bloodSugar: { type: Number, default: 85 },
      meds: { type: Number, default: 90 },
      insulin: { type: Number, default: 90 },
      water: { type: Number, default: 80 },
      exercise: { type: Number, default: 75 },
      diet: { type: Number, default: 80 },
      sleep: { type: Number, default: 70 },
      stress: { type: Number, default: 80 },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('HealthScore', healthScoreSchema);
