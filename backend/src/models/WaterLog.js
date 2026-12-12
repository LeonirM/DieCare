const mongoose = require('mongoose');

const waterLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    amount: {
      type: Number, // in ml
      required: [true, 'Water amount in ml is required'],
      min: [50, 'Minimum water intake is 50 ml'],
      max: [5000, 'Maximum single intake entry is 5000 ml'],
    },
    recordedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('WaterLog', waterLogSchema);
