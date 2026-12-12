const mongoose = require('mongoose');

const exerciseQuestionnaireSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    hasExercisedBefore: {
      type: Boolean,
      default: false,
    },
    fitnessLevel: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },
    preferredLocation: {
      type: String,
      enum: ['Home', 'Gym', 'Outdoor'],
      default: 'Home',
    },
    preferredTime: {
      type: String,
      enum: ['Morning', 'Afternoon', 'Evening'],
      default: 'Morning',
    },
    availableTimeMins: {
      type: Number,
      enum: [15, 30, 45, 60],
      default: 30,
    },
    preferredTypes: [
      {
        type: String,
        enum: [
          'Walking',
          'Yoga',
          'Stretching',
          'Cycling',
          'Strength Training',
          'Resistance Band',
          'Bodyweight Exercises',
        ],
      },
    ],
    kneePain: {
      type: Boolean,
      default: false,
    },
    backPain: {
      type: Boolean,
      default: false,
    },
    jointPain: {
      type: Boolean,
      default: false,
    },
    doctorRestrictions: {
      type: String,
      default: '',
    },
    weeklyRestDay: {
      type: String,
      enum: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      default: 'Sunday',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ExerciseQuestionnaire', exerciseQuestionnaireSchema);
