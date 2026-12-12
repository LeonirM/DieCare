const mongoose = require('mongoose');

const aiMessageSchema = new mongoose.Schema(
  {
    chatId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AiChat',
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    sender: {
      type: String,
      enum: ['user', 'assistant'],
      required: true,
    },
    text: {
      type: String,
      required: true,
    },
    structuredResponse: {
      summary: { type: String, default: '' },
      answer: { type: String, default: '' },
      recommendations: [{ type: String }],
      riskLevel: {
        type: String,
        enum: ['Low', 'Moderate', 'High', 'Critical', 'None'],
        default: 'Low',
      },
      motivationalMessage: { type: String, default: '' },
      relatedModules: [{ type: String }],
      healthStatusSummary: { type: Object, default: null },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AiMessage', aiMessageSchema);
