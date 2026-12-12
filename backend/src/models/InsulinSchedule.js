const mongoose = require('mongoose');

const insulinScheduleSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    insulinName: {
      type: String,
      required: [true, 'Insulin name is required'],
      trim: true,
    },
    brand: {
      type: String,
      default: 'Humalog', // Humalog, Lantus, Novolog, Tresiba
    },
    type: {
      type: String,
      enum: ['Rapid Acting', 'Short Acting', 'Intermediate', 'Long Acting', 'Premixed'],
      default: 'Rapid Acting',
    },
    doseUnits: {
      type: Number,
      required: [true, 'Dose units are required'],
      min: [0.5, 'Minimum dose is 0.5 units'],
    },
    injectionTime: {
      type: String, // e.g. "08:00 AM"
      required: [true, 'Injection time is required'],
    },
    injectionSite: {
      type: String,
      enum: ['Abdomen', 'Left Arm', 'Right Arm', 'Left Thigh', 'Right Thigh', 'Left Hip', 'Right Hip'],
      default: 'Abdomen',
    },
    mealTiming: {
      type: String,
      enum: ['Before Breakfast', 'Before Lunch', 'Before Dinner', 'Before Sleep', 'Breakfast', 'Lunch', 'Dinner', 'Bedtime'],
      default: 'Before Breakfast',
    },
    doctorNotes: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['Active', 'Inactive', 'Paused', 'Archived'],
      default: 'Active',
      index: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('InsulinSchedule', insulinScheduleSchema);
