const mongoose = require('mongoose');

const aiInsightSchema = new mongoose.Schema(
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
    },
    insightText: {
      type: String,
      required: true,
    },
    goal: {
      type: String,
      default: '',
    },
    reminder: {
      type: String,
      default: '',
    },
    recommendation: {
      type: String,
      default: '',
    },
    riskLevel: {
      type: String,
      enum: ['Low', 'Moderate', 'High', 'Critical'],
      default: 'Low',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AiInsight', aiInsightSchema);
