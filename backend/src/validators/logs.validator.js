const { z } = require('zod');

const bloodSugarSchema = z.object({
  value: z.coerce.number().min(20, 'Minimum 20 mg/dL').max(600, 'Maximum 600 mg/dL'),
  mealTime: z.enum(['fasting', 'before_meal', 'after_meal', 'bedtime', 'random']).optional().default('random'),
  notes: z.string().max(250).optional().default(''),
});

const waterSchema = z.object({
  amount: z.coerce.number().min(50, 'Minimum 50 ml').max(5000, 'Maximum 5000 ml'),
});

const weightSchema = z.object({
  weight: z.coerce.number().min(2, 'Minimum 2 kg').max(500, 'Maximum 500 kg'),
  notes: z.string().optional().default(''),
});

const mealSchema = z.object({
  mealType: z.enum(['breakfast', 'lunch', 'dinner', 'snack']),
  description: z.string().min(1, 'Description is required'),
  calories: z.coerce.number().min(0).optional().default(0),
  protein: z.coerce.number().min(0).optional().default(0),
  carbs: z.coerce.number().min(0).optional().default(0),
  fat: z.coerce.number().min(0).optional().default(0),
});

const exerciseSchema = z.object({
  exerciseType: z.string().min(1, 'Exercise type is required'),
  duration: z.coerce.number().min(1, 'Minimum 1 minute'),
  caloriesBurned: z.coerce.number().min(0).optional().default(0),
  steps: z.coerce.number().min(0).optional().default(0),
  notes: z.string().optional().default(''),
});

const medicationSchema = z.object({
  medicineName: z.string().min(1, 'Medicine name is required'),
  dosage: z.string().min(1, 'Dosage is required'),
  taken: z.boolean().optional().default(true),
  scheduledTime: z.string().optional().default('Morning'),
});

const insulinSchema = z.object({
  insulinType: z.enum(['rapid', 'short', 'intermediate', 'long']).optional().default('rapid'),
  units: z.coerce.number().min(0.5, 'Minimum 0.5 units').max(100, 'Maximum 100 units'),
  timing: z.string().optional().default('Before Meal'),
  notes: z.string().optional().default(''),
});

module.exports = {
  bloodSugarSchema,
  waterSchema,
  weightSchema,
  mealSchema,
  exerciseSchema,
  medicationSchema,
  insulinSchema,
};
