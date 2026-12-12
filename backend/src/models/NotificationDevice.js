const mongoose = require('mongoose');

const notificationDeviceSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    fcmToken: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    deviceType: {
      type: String,
      default: 'web',
    },
    browser: {
      type: String,
      default: 'Unknown Browser',
    },
    platform: {
      type: String,
      default: 'Unknown Platform',
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    lastUsedAt: {
      type: Date,
      default: Date.now,
    },
    lastSuccessfulPushAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('NotificationDevice', notificationDeviceSchema);
