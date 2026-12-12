import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useLogMedication } from '../../hooks/useDashboardData';
import { X, Pill } from 'lucide-react';

const schema = z.object({
  medicineName: z.string().min(1, 'Medicine name is required'),
  dosage: z.string().min(1, 'Dosage is required'),
  taken: z.boolean().default(true),
  scheduledTime: z.string().optional().default('Morning'),
});

const LogMedicationModal = ({ isOpen, onClose }) => {
  const logMedicationMutation = useLogMedication();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      medicineName: 'Metformin',
      dosage: '500mg',
      taken: true,
      scheduledTime: 'Morning',
    },
  });

  if (!isOpen) return null;

  const onSubmit = async (data) => {
    try {
      await logMedicationMutation.mutateAsync(data);
      reset();
      onClose();
    } catch (e) {}
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-100 animate-fadeIn">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600">
              <Pill className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Take Medication</h3>
              <p className="text-xs text-slate-500">Record prescribed medicine intake</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
              Medicine Name *
            </label>
            <input
              type="text"
              placeholder="e.g. Metformin, Januvia"
              {...register('medicineName')}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-purple-500"
            />
            {errors.medicineName && <p className="text-rose-500 text-xs mt-1">{errors.medicineName.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                Dosage *
              </label>
              <input
                type="text"
                placeholder="e.g. 500mg, 1 tab"
                {...register('dosage')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs outline-none focus:border-purple-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                Scheduled Time
              </label>
              <select
                {...register('scheduledTime')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs outline-none bg-white focus:border-purple-500"
              >
                <option value="Morning">Morning</option>
                <option value="Afternoon">Afternoon</option>
                <option value="Evening">Evening</option>
                <option value="Bedtime">Bedtime</option>
              </select>
            </div>
          </div>

          <div className="pt-4 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={logMedicationMutation.isPending}
              className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs shadow-md shadow-purple-500/20 disabled:opacity-70"
            >
              {logMedicationMutation.isPending ? 'Logging...' : 'Confirm Taken'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LogMedicationModal;
