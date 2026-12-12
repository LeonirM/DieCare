import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCreateMedication, useUpdateMedication } from '../../hooks/useMedicationData';
import { X, Pill, Plus } from 'lucide-react';

const schema = z.object({
  medicineName: z.string().min(1, 'Medicine Name is required'),
  medicineType: z.enum(['Tablet', 'Capsule', 'Injection', 'Syrup', 'Other']),
  dosage: z.string().min(1, 'Dosage is required'),
  unit: z.enum(['mg', 'ml', 'tablet', 'capsule']),
  frequency: z.enum(['Once Daily', 'Twice Daily', 'Three Times', 'Custom']),
  times: z.array(z.string()).min(1, 'Select at least one reminder time'),
  foodTiming: z.enum(['Before Food', 'After Food']),
  startDate: z.string().min(1, 'Start Date is required'),
  endDate: z.string().min(1, 'End Date is required'),
  doctorName: z.string().optional(),
  prescriptionNotes: z.string().optional(),
  medicineColor: z.string().optional(),
});

const AddMedicationModal = ({ isOpen, onClose, initialData = null }) => {
  const createMutation = useCreateMedication();
  const updateMutation = useUpdateMedication();
  const isEditing = !!initialData;

  const todayStr = new Date().toISOString().split('T')[0];
  const nextMonth = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      medicineName: '',
      medicineType: 'Tablet',
      dosage: '500',
      unit: 'mg',
      frequency: 'Once Daily',
      times: ['Morning'],
      foodTiming: 'After Food',
      startDate: todayStr,
      endDate: nextMonth,
      doctorName: '',
      prescriptionNotes: '',
      medicineColor: '#3B82F6',
    },
  });

  useEffect(() => {
    if (initialData) {
      reset({
        medicineName: initialData.medicineName || '',
        medicineType: initialData.medicineType || 'Tablet',
        dosage: initialData.dosage || '500',
        unit: initialData.unit || 'mg',
        frequency: initialData.frequency || 'Once Daily',
        times: initialData.times || ['Morning'],
        foodTiming: initialData.foodTiming || 'After Food',
        startDate: initialData.startDate || todayStr,
        endDate: initialData.endDate || nextMonth,
        doctorName: initialData.doctorName || '',
        prescriptionNotes: initialData.prescriptionNotes || '',
        medicineColor: initialData.medicineColor || '#3B82F6',
      });
    } else {
      reset({
        medicineName: '',
        medicineType: 'Tablet',
        dosage: '500',
        unit: 'mg',
        frequency: 'Once Daily',
        times: ['Morning'],
        foodTiming: 'After Food',
        startDate: todayStr,
        endDate: nextMonth,
        doctorName: '',
        prescriptionNotes: '',
        medicineColor: '#3B82F6',
      });
    }
  }, [initialData, isOpen, reset, todayStr, nextMonth]);

  if (!isOpen) return null;

  const onSubmit = async (formData) => {
    try {
      if (isEditing) {
        await updateMutation.mutateAsync({ id: initialData._id, ...formData });
      } else {
        await createMutation.mutateAsync(formData);
      }
      reset();
      onClose();
    } catch (e) {}
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-100 animate-fadeIn my-8">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-600 text-white shadow-sm">
              <Pill className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                {isEditing ? 'Edit Medication Prescription' : 'Add Medication Prescription'}
              </h3>
              <p className="text-xs text-slate-500">Record dosage, food timing, and schedule</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Medicine Name */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                Medicine Name *
              </label>
              <input
                type="text"
                placeholder="e.g. Metformin HCL"
                {...register('medicineName')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium outline-none focus:border-blue-500"
              />
              {errors.medicineName && <p className="text-rose-500 text-xs mt-1">{errors.medicineName.message}</p>}
            </div>

            {/* Medicine Type */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                Form Type *
              </label>
              <select
                {...register('medicineType')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-white outline-none focus:border-blue-500"
              >
                <option value="Tablet">Tablet</option>
                <option value="Capsule">Capsule</option>
                <option value="Injection">Injection</option>
                <option value="Syrup">Syrup</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Dosage */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                Dosage Amount *
              </label>
              <input
                type="text"
                placeholder="e.g. 500"
                {...register('dosage')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs outline-none focus:border-blue-500"
              />
              {errors.dosage && <p className="text-rose-500 text-xs mt-1">{errors.dosage.message}</p>}
            </div>

            {/* Unit */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                Unit *
              </label>
              <select
                {...register('unit')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-white outline-none focus:border-blue-500"
              >
                <option value="mg">mg</option>
                <option value="ml">ml</option>
                <option value="tablet">tablet</option>
                <option value="capsule">capsule</option>
              </select>
            </div>

            {/* Food Timing */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                Food Timing *
              </label>
              <select
                {...register('foodTiming')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-white outline-none focus:border-blue-500"
              >
                <option value="After Food">After Food</option>
                <option value="Before Food">Before Food</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Start Date */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                Start Date *
              </label>
              <input
                type="date"
                {...register('startDate')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs outline-none focus:border-blue-500"
              />
            </div>

            {/* End Date */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                End Date *
              </label>
              <input
                type="date"
                {...register('endDate')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
              Prescribing Doctor (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Dr. A. Sharma (Endocrinologist)"
              {...register('doctorName')}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs outline-none focus:border-blue-500"
            />
          </div>

          <div className="pt-4 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending || updateMutation.isPending}
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-md shadow-blue-500/20 disabled:opacity-70"
            >
              {createMutation.isPending || updateMutation.isPending
                ? 'Saving...'
                : isEditing
                ? 'Update Medication'
                : 'Save Medication'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddMedicationModal;
