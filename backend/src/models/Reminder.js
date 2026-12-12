const mongoose = require('mongoose');

const reminderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Reminder title is required'],
      trim: true,
    },
    reminderType: {
      type: String,
      enum: ['Medicine', 'Insulin', 'Blood Sugar', 'Water', 'Exercise', 'Meals'],
      required: true,
    },
    time: {
      type: String, // e.g. "08:00 AM"
      required: [true, 'Reminder time is required'],
    },
    frequency: {
      type: String,
      enum: ['Daily', 'Weekly', 'Custom Days'],
      default: 'Daily',
    },
    days: {
      type: [String], // ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
      default: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    },
    status: {
      type: String,
      enum: ['Upcoming', 'Completed', 'Skipped', 'Missed'],
      default: 'Upcoming',
    },
    referenceId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Reminder', reminderSchema);
