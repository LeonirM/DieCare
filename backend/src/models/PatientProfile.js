const mongoose = require('mongoose');

const patientProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    // Step 1: Personal Information
    age: {
      type: Number,
      required: [true, 'Age is required'],
      min: [1, 'Age must be positive'],
      max: [120, 'Please enter a valid age'],
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'other', 'prefer_not_to_say'],
      required: [true, 'Gender is required'],
    },
    height: {
      type: Number, // in cm
      required: [true, 'Height is required'],
      min: [30, 'Height must be at least 30 cm'],
      max: [300, 'Height cannot exceed 300 cm'],
    },
    weight: {
      type: Number, // in kg
      required: [true, 'Weight is required'],
      min: [2, 'Weight must be at least 2 kg'],
      max: [500, 'Weight cannot exceed 500 kg'],
    },
    bmi: {
      type: Number,
      required: true,
    },
    emergencyContact: {
      name: { type: String, default: '' },
      phone: { type: String, default: '' },
      relation: { type: String, default: '' },
    },

    // Step 2: Medical Information
    diabetesType: {
      type: String,
      enum: ['type1', 'type2', 'prediabetes', 'gestational'],
      required: [true, 'Diabetes type is required'],
    },
    diagnosisDate: {
      type: String,
      default: '',
    },
    hba1c: {
      type: Number,
      default: 6.5,
      min: [3, 'HbA1c must be at least 3%'],
      max: [20, 'HbA1c cannot exceed 20%'],
    },
    fastingSugar: {
      type: Number, // mg/dL
      default: 100,
    },
    postMealSugar: {
      type: Number, // mg/dL
      default: 140,
    },
    bloodPressure: {
      type: String, // e.g. "120/80"
      default: '120/80',
    },
    usesInsulin: {
      type: Boolean,
      default: false,
    },
    currentMedicines: {
      type: [String],
      default: [],
    },
    allergies: {
      type: [String],
      default: [],
    },

    // Step 3: Lifestyle
    occupation: {
      type: String,
      default: '',
    },
    activityLevel: {
      type: String,
      enum: ['sedentary', 'lightly_active', 'moderately_active', 'very_active', 'extra_active'],
      default: 'moderately_active',
    },
    exerciseDays: {
      type: Number,
      default: 3,
      min: 0,
      max: 7,
    },
    sleepHours: {
      type: Number,
      default: 7,
      min: 1,
      max: 24,
    },
    waterIntake: {
      type: Number, // in Liters
      default: 2.5,
    },
    stressLevel: {
      type: Number, // 1 to 10 scale
      default: 5,
      min: 1,
      max: 10,
    },
    smoking: {
      type: String,
      enum: ['never', 'former', 'current'],
      default: 'never',
    },
    alcohol: {
      type: String,
      enum: ['never', 'occasional', 'frequent'],
      default: 'never',
    },
    foodPreference: {
      type: String,
      enum: ['vegetarian', 'non_vegetarian', 'vegan', 'jain'],
      default: 'vegetarian',
    },
    cuisine: {
      type: [String],
      default: ['Indian'],
    },
    foodAllergies: {
      type: [String],
      default: [],
    },

    // Step 4: Goals
    goals: {
      type: [String],
      default: ['maintain_sugar'],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('PatientProfile', patientProfileSchema);
