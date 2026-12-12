const mongoose = require('mongoose');

const syncHistorySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    syncStartedAt: {
      type: Date,
      default: Date.now,
    },
    syncCompletedAt: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ['success', 'failed'],
      required: true,
    },
    recordsFetched: {
      type: Number,
      default: 0,
    },
    recordsCreated: {
      type: Number,
      default: 0,
    },
    recordsUpdated: {
      type: Number,
      default: 0,
    },
    errorMessage: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SyncHistory', syncHistorySchema);
