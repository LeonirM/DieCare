const mongoose = require('mongoose');

const insulinLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    insulinScheduleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'InsulinSchedule',
      required: false,
    },
    insulinName: {
      type: String,
      required: [true, 'Insulin name is required'],
    },
    units: {
      type: Number,
      default: 0,
    },
    date: {
      type: String, // "YYYY-MM-DD"
      required: true,
      index: true,
    },
    scheduledTime: {
      type: String, // "08:00 AM"
    },
    timing: {
      type: String, // "Before Breakfast", "Before Lunch", etc.
      default: 'Before Breakfast',
    },
    status: {
      type: String,
      enum: ['Taken', 'Skipped', 'Missed', 'Pending'],
      default: 'Taken',
      index: true,
    },
    injectionSite: {
      type: String,
      default: 'Abdomen',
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

module.exports = mongoose.model('InsulinLog', insulinLogSchema);
