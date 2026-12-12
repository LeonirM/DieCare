const { z } = require('zod');

const medicationSchema = z.object({
  medicineName: z.string().min(1, 'Medicine Name is required'),
  medicineType: z.enum(['Tablet', 'Capsule', 'Injection', 'Syrup', 'Other']).default('Tablet'),
  dosage: z.string().min(1, 'Dosage is required'),
  unit: z.enum(['mg', 'ml', 'tablet', 'capsule']).default('mg'),
  frequency: z.enum(['Once Daily', 'Twice Daily', 'Three Times', 'Custom']).default('Once Daily'),
  times: z.array(z.string()).default(['Morning']),
  foodTiming: z.enum(['Before Food', 'After Food']).default('After Food'),
  startDate: z.string().min(1, 'Start Date is required'),
  endDate: z.string().min(1, 'End Date is required'),
  doctorName: z.string().optional().default(''),
  prescriptionNotes: z.string().optional().default(''),
  medicineColor: z.string().optional().default('#3B82F6'),
  status: z.enum(['Active', 'Paused', 'Archived']).optional().default('Active'),
});

const logMedicationSchema = z.object({
  medicationId: z.string().optional(),
  medicineName: z.string().min(1, 'Medicine name required'),
  dosage: z.string().min(1, 'Dosage required'),
  status: z.enum(['Taken', 'Skipped', 'Snoozed', 'Missed']).default('Taken'),
  scheduledTime: z.string().optional().default('Morning'),
});

module.exports = {
  medicationSchema,
  logMedicationSchema,
};
