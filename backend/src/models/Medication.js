const mongoose = require('mongoose');

const medicationSchema = new mongoose.Schema(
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
    medicineType: {
      type: String,
      enum: ['Tablet', 'Capsule', 'Injection', 'Syrup', 'Other'],
      default: 'Tablet',
    },
    dosage: {
      type: String,
      required: [true, 'Dosage is required'], // e.g. "500", "1"
    },
    unit: {
      type: String,
      enum: ['mg', 'ml', 'tablet', 'capsule'],
      default: 'mg',
    },
    frequency: {
      type: String,
      enum: ['Once Daily', 'Twice Daily', 'Three Times', 'Custom'],
      default: 'Once Daily',
    },
    times: {
      type: [String], // ['Morning', 'Evening']
      default: ['Morning'],
    },
    foodTiming: {
      type: String,
      enum: ['Before Food', 'After Food'],
      default: 'After Food',
    },
    startDate: {
      type: String, // YYYY-MM-DD
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: String, // YYYY-MM-DD
      required: [true, 'End date is required'],
    },
    doctorName: {
      type: String,
      default: '',
    },
    prescriptionNotes: {
      type: String,
      default: '',
    },
    medicineColor: {
      type: String,
      default: '#3B82F6',
    },
    status: {
      type: String,
      enum: ['Active', 'Paused', 'Archived'],
      default: 'Active',
      index: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Medication', medicationSchema);
