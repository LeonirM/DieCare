const mongoose = require('mongoose');

const weightLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    weight: {
      type: Number, // in kg
      required: [true, 'Weight is required'],
      min: [2, 'Weight must be at least 2 kg'],
      max: [500, 'Weight cannot exceed 500 kg'],
    },
    notes: {
      type: String,
      default: '',
    },
    recordedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('WeightLog', weightLogSchema);
