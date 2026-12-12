const mongoose = require('mongoose');

const fitnessDataSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    metricType: {
      type: String,
      enum: ['steps', 'distance', 'calories', 'heartRate', 'activeMinutes', 'sleep', 'moveMinutes'],
      required: true,
      index: true,
    },
    value: {
      type: Number,
      required: true,
      default: 0,
    },
    unit: {
      type: String,
      default: '',
    },
    date: {
      type: String, // YYYY-MM-DD
      required: true,
      index: true,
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
    source: {
      type: String,
      default: 'com.google.android.apps.fitness',
    },
    sourceDataId: {
      type: String,
      default: '',
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true }
);

// Compound Unique Index: One document per user per metricType per date (for daily metrics)
fitnessDataSchema.index(
  { userId: 1, metricType: 1, date: 1, startTime: 1 },
  { unique: true }
);

const FitnessData = mongoose.model('FitnessData', fitnessDataSchema);

// Auto-drop legacy indexes if present in MongoDB Atlas
FitnessData.collection.dropIndex('userId_1_metricType_1_startTime_1_endTime_1').catch(() => {});
FitnessData.collection.dropIndex('userId_1_date_1').catch(() => {});

module.exports = FitnessData;
