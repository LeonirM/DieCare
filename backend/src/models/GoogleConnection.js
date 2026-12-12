const mongoose = require('mongoose');

const googleConnectionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    googleAccountId: {
      type: String,
      default: '',
    },
    googleEmail: {
      type: String,
      default: '',
    },
    accessToken: {
      type: String,
      select: false, // Never return tokens in standard queries
    },
    refreshToken: {
      type: String,
      select: false, // Never return tokens in standard queries
    },
    tokenExpiry: {
      type: Date,
      default: null,
    },
    scopes: {
      type: [String],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    connectedAt: {
      type: Date,
      default: Date.now,
    },
    lastSyncAt: {
      type: Date,
      default: null,
    },
    lastSyncStatus: {
      type: String,
      enum: ['success', 'failed', 'syncing', 'idle'],
      default: 'idle',
    },
    lastSyncError: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('GoogleConnection', googleConnectionSchema);
