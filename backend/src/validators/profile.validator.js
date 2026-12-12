const { z } = require('zod');

const onboardingSchema = z.object({
  // Step 1: Personal Information
  age: z.coerce.number().min(1, 'Age must be positive').max(120, 'Enter valid age'),
  gender: z.enum(['male', 'female', 'other', 'prefer_not_to_say']),
  height: z.coerce.number().min(30, 'Height must be positive').max(300, 'Enter valid height in cm'),
  weight: z.coerce.number().min(2, 'Weight must be positive').max(500, 'Enter valid weight in kg'),
  emergencyContact: z.object({
    name: z.string().optional().default(''),
    phone: z.string().optional().default(''),
    relation: z.string().optional().default(''),
  }).optional(),

  // Step 2: Medical Information
  diabetesType: z.enum(['type1', 'type2', 'prediabetes', 'gestational']),
  diagnosisDate: z.string().optional().default(''),
  hba1c: z.coerce.number().min(3, 'HbA1c must be positive').max(20, 'HbA1c cannot exceed 20%'),
  fastingSugar: z.coerce.number().min(20, 'Must be positive sugar level').max(600, 'Enter valid reading'),
  postMealSugar: z.coerce.number().min(20, 'Must be positive sugar level').max(600, 'Enter valid reading'),
  bloodPressure: z.string().optional().default('120/80'),
  usesInsulin: z.boolean().optional().default(false),
  currentMedicines: z.array(z.string()).optional().default([]),
  allergies: z.array(z.string()).optional().default([]),

  // Step 3: Lifestyle
  occupation: z.string().optional().default(''),
  activityLevel: z.enum(['sedentary', 'lightly_active', 'moderately_active', 'very_active', 'extra_active']).optional().default('moderately_active'),
  exerciseDays: z.coerce.number().min(0).max(7).optional().default(3),
  sleepHours: z.coerce.number().min(1).max(24).optional().default(7),
  waterIntake: z.coerce.number().min(0.5).max(10).optional().default(2.5),
  stressLevel: z.coerce.number().min(1).max(10).optional().default(5),
  smoking: z.enum(['never', 'former', 'current']).optional().default('never'),
  alcohol: z.enum(['never', 'occasional', 'frequent']).optional().default('never'),
  foodPreference: z.enum(['vegetarian', 'non_vegetarian', 'vegan', 'jain']).optional().default('vegetarian'),
  cuisine: z.array(z.string()).optional().default(['Indian']),
  foodAllergies: z.array(z.string()).optional().default([]),

  // Step 4: Goals
  goals: z.array(z.string()).min(1, 'Please select at least one goal'),
});

module.exports = {
  onboardingSchema,
};
