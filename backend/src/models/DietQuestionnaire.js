const mongoose = require('mongoose');

const dietQuestionnaireSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    // 1. Diet Type
    dietType: {
      type: String,
      enum: ['Vegetarian', 'Non Vegetarian', 'Eggetarian', 'Vegan', 'Jain'],
      default: 'Vegetarian',
    },
    // 2. Preferred Cuisine
    preferredCuisine: {
      type: [String],
      default: ['North Indian'],
    },
    // 3. Meals Per Day
    mealsPerDay: {
      type: Number,
      enum: [3, 4, 5, 6],
      default: 6,
    },
    // 4. Any Food Allergy
    allergies: {
      type: [String],
      default: [],
    },
    // 5. Foods You Love
    foodsLove: {
      type: [String],
      default: [],
    },
    // 6. Foods You Hate
    foodsHate: {
      type: [String],
      default: [],
    },
    // 7. Budget
    budget: {
      type: String,
      enum: ['Low', 'Medium', 'High'],
      default: 'Medium',
    },
    // 8. Cooking Time
    cookingTime: {
      type: String,
      enum: ['15 Minutes', '30 Minutes', '1 Hour', 'No Preference'],
      default: '30 Minutes',
    },
    // 9. Office / College
    isOfficeCollege: {
      type: Boolean,
      default: false,
    },
    // 10. Do you carry lunch?
    carriesLunch: {
      type: Boolean,
      default: true,
    },
    // 11. Preferred Meal Timing
    preferredMealTiming: {
      breakfast: { type: String, default: '08:00 AM' },
      lunch: { type: String, default: '01:00 PM' },
      dinner: { type: String, default: '08:00 PM' },
      snackTiming: { type: String, default: '05:00 PM' },
    },
    // 12. Exercise Timing
    exerciseTiming: {
      type: String,
      enum: ['Morning', 'Evening', 'Night'],
      default: 'Morning',
    },
    // 13. Water Goal (Liters)
    waterGoal: {
      type: Number,
      default: 2.5,
    },
    // 14. Weight Goal
    weightGoal: {
      type: String,
      enum: ['Weight Loss', 'Weight Maintenance', 'Weight Gain'],
      default: 'Weight Maintenance',
    },
    // 15. Religious Restrictions
    religiousRestrictions: {
      type: String,
      default: 'None',
    },
    // 16. Cheat Meal Frequency
    cheatMealFrequency: {
      type: String,
      enum: ['Never', 'Once Week', 'Twice Week'],
      default: 'Never',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('DietQuestionnaire', dietQuestionnaireSchema);
