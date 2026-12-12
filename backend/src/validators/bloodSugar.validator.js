const { z } = require('zod');

const preprocessPayload = (raw) => {
  if (typeof raw === 'object' && raw !== null) {
    const data = { ...raw };
    if (data.readingValue === undefined && data.value !== undefined) {
      data.readingValue = Number(data.value);
    }
    if (!data.readingType && data.mealTime) {
      const map = {
        fasting: 'Fasting',
        before_meal: 'Before Lunch',
        after_meal: 'After Lunch',
        bedtime: 'Bedtime',
        random: 'Random',
      };
      data.readingType = map[data.mealTime] || 'Fasting';
    }
    if (!data.date) {
      data.date = new Date().toISOString().split('T')[0];
    }
    if (!data.time) {
      data.time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return data;
  }
  return raw;
};

const baseGlucoseObject = z.object({
  readingValue: z.coerce.number().min(20, 'Reading must be at least 20 mg/dL').max(600, 'Reading cannot exceed 600 mg/dL'),
  readingType: z.enum([
    'Fasting',
    'Before Breakfast',
    'After Breakfast',
    'Before Lunch',
    'After Lunch',
    'Before Dinner',
    'After Dinner',
    'Bedtime',
    'Random',
  ], { required_error: 'Reading type is required' }),
  date: z.string().refine((val) => {
    const inputDate = new Date(val);
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    return inputDate <= today;
  }, { message: 'Date cannot be in the future' }),
  time: z.string().min(1, 'Time is required'),
  notes: z.string().optional().default(''),
  mealTag: z.string().optional().default(''),
  device: z.string().optional().default('Manual'),
  location: z.string().optional().default('Fingerstick'),
});

const createBloodSugarSchema = z.preprocess(preprocessPayload, baseGlucoseObject);
const updateBloodSugarSchema = z.preprocess(preprocessPayload, baseGlucoseObject.partial());

module.exports = {
  createBloodSugarSchema,
  updateBloodSugarSchema,
};
