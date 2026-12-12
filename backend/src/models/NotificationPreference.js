const mongoose = require('mongoose');

const channelToggleSchema = new mongoose.Schema(
  {
    inApp: { type: Boolean, default: true },
    push: { type: Boolean, default: true },
  },
  { _id: false }
);

const notificationPreferenceSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    channels: {
      type: channelToggleSchema,
      default: () => ({ inApp: true, push: true }),
    },
    types: {
      MEDICATION: { type: channelToggleSchema, default: () => ({ inApp: true, push: true }) },
      INSULIN: { type: channelToggleSchema, default: () => ({ inApp: true, push: true }) },
      BLOOD_SUGAR: { type: channelToggleSchema, default: () => ({ inApp: true, push: true }) },
      DIET: { type: channelToggleSchema, default: () => ({ inApp: true, push: true }) },
      EXERCISE: { type: channelToggleSchema, default: () => ({ inApp: true, push: true }) },
      SYSTEM: { type: channelToggleSchema, default: () => ({ inApp: true, push: true }) },
      HEALTH: { type: channelToggleSchema, default: () => ({ inApp: true, push: true }) },
    },
    timezone: {
      type: String,
      default: 'Asia/Kolkata',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('NotificationPreference', notificationPreferenceSchema);
