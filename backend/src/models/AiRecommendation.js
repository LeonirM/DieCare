const mongoose = require('mongoose');

const aiRecommendationSchema = new mongoose.Schema(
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
    recommendations: [
      {
        category: { type: String, required: true }, // Exercise, Hydration, Medication, Stress, Sleep, Diet
        title: { type: String, required: true },
        description: { type: String, required: true },
        priority: { type: String, enum: ['High', 'Medium', 'Low'], default: 'Medium' },
      },
    ],
    warnings: [
      { type: String },
    ],
    motivationalMessage: {
      type: String,
      default: 'Keep up the great work on your glycemic health journey!',
    },
    aiInsights: [
      { type: String },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('AiRecommendation', aiRecommendationSchema);
