const mongoose = require('mongoose');

const activitySessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    activityType: {
      type: String,
      required: true,
      default: 'Walking',
    },
    startTime: {
      type: Date,
      required: true,
      index: true,
    },
    endTime: {
      type: Date,
      required: true,
      index: true,
    },
    duration: {
      type: Number, // in minutes
      default: 0,
    },
    distance: {
      type: Number, // in kilometers
      default: 0,
    },
    calories: {
      type: Number, // in kcal
      default: 0,
    },
    steps: {
      type: Number,
      default: 0,
    },
    source: {
      type: String,
      default: 'com.google.android.apps.fitness',
    },
    sourceDataId: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

activitySessionSchema.index(
  { userId: 1, startTime: 1, endTime: 1, activityType: 1 },
  { unique: true }
);

module.exports = mongoose.model('ActivitySession', activitySessionSchema);
