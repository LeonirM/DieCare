const { z } = require('zod');

const insulinSchema = z.object({
  insulinName: z.string().min(1, 'Insulin Name is required'),
  brand: z.string().optional().default('Humalog'),
  type: z.enum(['Rapid Acting', 'Short Acting', 'Intermediate', 'Long Acting', 'Premixed']).optional().default('Rapid Acting'),
  doseUnits: z.coerce.number().min(0.1, 'Dose must be greater than 0'),
  injectionTime: z.string().min(1, 'Injection Time is required'),
  injectionSite: z.enum(['Abdomen', 'Left Arm', 'Right Arm', 'Left Thigh', 'Right Thigh', 'Left Hip', 'Right Hip']).optional().default('Abdomen'),
  mealTiming: z.enum(['Before Breakfast', 'Before Lunch', 'Before Dinner', 'Before Sleep', 'Breakfast', 'Lunch', 'Dinner', 'Bedtime']).optional().default('Before Breakfast'),
  doctorNotes: z.string().optional().default(''),
  status: z.enum(['Active', 'Inactive', 'Paused', 'Archived']).optional().default('Active'),
});

const logInsulinSchema = z.object({
  insulinScheduleId: z.string().optional(),
  insulinName: z.string().min(1, 'Insulin Name required'),
  units: z.coerce.number().min(0, 'Units must be >= 0').default(0),
  date: z.string().optional(),
  scheduledTime: z.string().optional(),
  injectionSite: z.enum(['Abdomen', 'Left Arm', 'Right Arm', 'Left Thigh', 'Right Thigh', 'Left Hip', 'Right Hip']).optional().default('Abdomen'),
  status: z.enum(['Taken', 'Skipped', 'Missed', 'Pending']).default('Taken'),
  notes: z.string().optional().default(''),
});

module.exports = {
  insulinSchema,
  logInsulinSchema,
};
