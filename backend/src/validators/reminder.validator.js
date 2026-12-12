const { z } = require('zod');

const reminderSchema = z.object({
  title: z.string().min(1, 'Reminder title is required'),
  reminderType: z.enum(['Medicine', 'Insulin', 'Blood Sugar', 'Water', 'Exercise', 'Meals']),
  time: z.string().min(1, 'Time is required'),
  frequency: z.enum(['Daily', 'Weekly', 'Custom Days']).default('Daily'),
  days: z.array(z.string()).optional().default(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']),
  status: z.enum(['Upcoming', 'Completed', 'Skipped', 'Missed']).optional().default('Upcoming'),
});

module.exports = {
  reminderSchema,
};
