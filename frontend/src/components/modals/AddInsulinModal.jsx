import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCreateInsulin, useUpdateInsulin } from '../../hooks/useInsulinData';
import { X, Syringe, Clock } from 'lucide-react';

const schema = z.object({
  insulinName: z.string().min(1, 'Insulin Name is required'),
  brand: z.string().optional(),
  type: z.enum(['Rapid Acting', 'Short Acting', 'Intermediate', 'Long Acting', 'Premixed']).optional().default('Rapid Acting'),
  doseUnits: z.coerce.number().min(0.1, 'Dose must be > 0'),
  injectionTime: z.string().min(1, 'Time is required'),
  injectionSite: z.enum(['Abdomen', 'Left Arm', 'Right Arm', 'Left Thigh', 'Right Thigh', 'Left Hip', 'Right Hip']).optional().default('Abdomen'),
  mealTiming: z.enum(['Before Breakfast', 'Before Lunch', 'Before Dinner', 'Before Sleep', 'Breakfast', 'Lunch', 'Dinner', 'Bedtime']),
  status: z.enum(['Active', 'Inactive']).optional().default('Active'),
  doctorNotes: z.string().optional(),
});

const AddInsulinModal = ({ isOpen, onClose, initialData = null }) => {
  const createMutation = useCreateInsulin();
  const updateMutation = useUpdateInsulin();
  const isEditing = !!initialData;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      insulinName: 'Humalog',
      brand: 'Eli Lilly',
      type: 'Rapid Acting',
      doseUnits: 4,
      injectionTime: '08:00',
      injectionSite: 'Abdomen',
      mealTiming: 'Before Breakfast',
      status: 'Active',
      doctorNotes: '',
    },
  });

  useEffect(() => {
    if (initialData) {
      reset({
        insulinName: initialData.insulinName || 'Humalog',
        brand: initialData.brand || 'Eli Lilly',
        type: initialData.type || 'Rapid Acting',
        doseUnits: initialData.doseUnits || 4,
        injectionTime: initialData.injectionTime || '08:00',
        injectionSite: initialData.injectionSite || 'Abdomen',
        mealTiming: initialData.mealTiming || 'Before Breakfast',
        status: initialData.status || 'Active',
        doctorNotes: initialData.doctorNotes || '',
      });
    } else {
      reset({
        insulinName: 'Humalog',
        brand: 'Eli Lilly',
        type: 'Rapid Acting',
        doseUnits: 4,
        injectionTime: '08:00',
        injectionSite: 'Abdomen',
        mealTiming: 'Before Breakfast',
        status: 'Active',
        doctorNotes: '',
      });
    }
  }, [initialData, isOpen, reset]);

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
            <div className="p-2.5 rounded-xl bg-cyan-600 text-white shadow-sm">
              <Syringe className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                {isEditing ? 'Edit Insulin Schedule' : 'Create Insulin Schedule'}
              </h3>
              <p className="text-xs text-slate-500">Configure daily repeating dose parameters</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Insulin Name */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                Insulin Name *
              </label>
              <input
                type="text"
                placeholder="e.g. Humalog, Lantus, Novolog"
                {...register('insulinName')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium outline-none focus:border-cyan-500"
              />
              {errors.insulinName && <p className="text-rose-500 text-xs mt-1">{errors.insulinName.message}</p>}
            </div>

            {/* Scheduled Time */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-cyan-600" /> Scheduled Time *
              </label>
              <input
                type="time"
                {...register('injectionTime')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium outline-none focus:border-cyan-500 bg-white"
              />
              {errors.injectionTime && <p className="text-rose-500 text-xs mt-1">{errors.injectionTime.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Dose Timing */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                Dose Timing *
              </label>
              <select
                {...register('mealTiming')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-white outline-none focus:border-cyan-500"
              >
                <option value="Before Breakfast">Before Breakfast</option>
                <option value="Before Lunch">Before Lunch</option>
                <option value="Before Dinner">Before Dinner</option>
                <option value="Before Sleep">Before Sleep</option>
              </select>
            </div>

            {/* Dose Units */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                Dose Units *
              </label>
              <input
                type="number"
                step="0.5"
                {...register('doseUnits')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-900 outline-none focus:border-cyan-500"
              />
              {errors.doseUnits && <p className="text-rose-500 text-xs mt-1">{errors.doseUnits.message}</p>}
            </div>

            {/* Status (Active / Inactive) */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                Status *
              </label>
              <select
                {...register('status')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-white outline-none focus:border-cyan-500"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Insulin Type */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                Insulin Type
              </label>
              <select
                {...register('type')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-white outline-none focus:border-cyan-500"
              >
                <option value="Rapid Acting">Rapid Acting</option>
                <option value="Short Acting">Short Acting</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Long Acting">Long Acting</option>
                <option value="Premixed">Premixed</option>
              </select>
            </div>

            {/* Injection Site */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                Default Injection Site
              </label>
              <select
                {...register('injectionSite')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-white outline-none focus:border-cyan-500"
              >
                <option value="Abdomen">Abdomen</option>
                <option value="Left Arm">Left Arm</option>
                <option value="Right Arm">Right Arm</option>
                <option value="Left Thigh">Left Thigh</option>
                <option value="Right Thigh">Right Thigh</option>
                <option value="Left Hip">Left Hip</option>
                <option value="Right Hip">Right Hip</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
              Doctor Instructions / Notes
            </label>
            <input
              type="text"
              placeholder="e.g. Take 15 minutes prior to meal"
              {...register('doctorNotes')}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs outline-none focus:border-cyan-500"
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
              className="px-6 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-semibold text-xs shadow-md shadow-cyan-500/20 disabled:opacity-70"
            >
              {createMutation.isPending || updateMutation.isPending
                ? 'Saving...'
                : isEditing
                ? 'Update Insulin'
                : 'Save Insulin Schedule'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddInsulinModal;
