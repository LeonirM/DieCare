const mongoose = require('mongoose');

const medicationLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    medicineName: {
      type: String,
      required: [true, 'Medicine name is required'],
      trim: true,
    },
    dosage: {
      type: String, // e.g. "500mg", "1 tablet"
      required: [true, 'Dosage is required'],
    },
    taken: {
      type: Boolean,
      default: true,
    },
    scheduledTime: {
      type: String, // e.g. "08:00 AM", "Morning"
      default: 'Morning',
    },
    recordedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('MedicationLog', medicationLogSchema);
