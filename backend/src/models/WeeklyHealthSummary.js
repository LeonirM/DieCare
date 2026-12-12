const mongoose = require('mongoose');

const weeklyHealthSummarySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    weekStartDate: {
      type: String, // YYYY-MM-DD
      required: true,
    },
    weekEndDate: {
      type: String, // YYYY-MM-DD
      required: true,
    },
    achievements: [{ type: String }],
    areasOfImprovement: [{ type: String }],
    healthScoreTrend: {
      type: Object,
      default: { startScore: 80, endScore: 85, change: '+5' },
    },
    exerciseSummary: { type: String, default: '' },
    dietSummary: { type: String, default: '' },
    bloodSugarSummary: { type: String, default: '' },
    recommendations: [{ type: String }],
    motivationalMessage: { type: String, default: '' },
    riskLevel: {
      type: String,
      enum: ['Low', 'Moderate', 'High', 'Critical'],
      default: 'Low',
    },
    riskReasons: [{ type: String }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('WeeklyHealthSummary', weeklyHealthSummarySchema);
