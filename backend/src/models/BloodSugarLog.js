const mongoose = require('mongoose');

// Auto Classification Helper Function
const classifyReading = (val) => {
  if (val < 54) return 'Critical Low';
  if (val >= 54 && val <= 69) return 'Low';
  if (val >= 70 && val <= 140) return 'Normal';
  if (val >= 141 && val <= 180) return 'Slightly High';
  if (val >= 181 && val <= 250) return 'High';
  return 'Critical High';
};

const bloodSugarLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    readingValue: {
      type: Number,
      required: [true, 'Reading value is required'],
      min: [20, 'Reading value must be at least 20 mg/dL'],
      max: [600, 'Reading value cannot exceed 600 mg/dL'],
    },
    readingType: {
      type: String,
      enum: [
        'Fasting',
        'Before Breakfast',
        'After Breakfast',
        'Before Lunch',
        'After Lunch',
        'Before Dinner',
        'After Dinner',
        'Bedtime',
        'Random',
      ],
      required: [true, 'Reading type is required'],
      default: 'Fasting',
    },
    date: {
      type: String, // YYYY-MM-DD
      required: [true, 'Date is required'],
    },
    time: {
      type: String, // HH:MM AM/PM
      required: [true, 'Time is required'],
    },
    notes: {
      type: String,
      default: '',
      maxlength: 500,
    },
    mealTag: {
      type: String,
      default: '',
    },
    readingStatus: {
      type: String,
      enum: ['Critical Low', 'Low', 'Normal', 'Slightly High', 'High', 'Critical High'],
      required: true,
    },
    device: {
      type: String,
      default: 'Manual',
    },
    location: {
      type: String,
      default: 'Fingerstick',
    },
  },
  { timestamps: true }
);

// Pre-save middleware to automatically classify status before saving
bloodSugarLogSchema.pre('validate', function (next) {
  if (this.readingValue !== undefined) {
    this.readingStatus = classifyReading(this.readingValue);
  }
  next();
});

module.exports = mongoose.model('BloodSugarLog', bloodSugarLogSchema);
