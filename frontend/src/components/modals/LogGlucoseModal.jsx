import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useLogBloodSugar } from '../../hooks/useDashboardData';
import { X, Activity, Droplet } from 'lucide-react';

const schema = z.object({
  value: z.coerce.number().min(20, 'Minimum 20 mg/dL').max(600, 'Maximum 600 mg/dL'),
  mealTime: z.enum(['fasting', 'before_meal', 'after_meal', 'bedtime', 'random']),
  notes: z.string().max(250).optional(),
});

const LogGlucoseModal = ({ isOpen, onClose }) => {
  const logBloodSugarMutation = useLogBloodSugar();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      value: 110,
      mealTime: 'fasting',
      notes: '',
    },
  });

  if (!isOpen) return null;

  const onSubmit = async (data) => {
    try {
      const todayStr = new Date().toISOString().split('T')[0];
      const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const mealTypeMap = {
        fasting: 'Fasting',
        before_meal: 'Before Lunch',
        after_meal: 'After Lunch',
        bedtime: 'Bedtime',
        random: 'Random',
      };

      await logBloodSugarMutation.mutateAsync({
        readingValue: Number(data.value),
        readingType: mealTypeMap[data.mealTime] || 'Fasting',
        date: todayStr,
        time: timeStr,
        notes: data.notes || '',
        device: 'Manual',
        location: 'Fingerstick',
      });
      reset();
      onClose();
    } catch (e) {}
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-100 animate-fadeIn">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Log Blood Sugar</h3>
              <p className="text-xs text-slate-500">Record your current blood glucose reading</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
              Glucose Level (mg/dL) *
            </label>
            <div className="relative">
              <input
                type="number"
                {...register('value')}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-lg font-bold text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
              <span className="absolute right-4 top-3.5 text-xs font-bold text-slate-400">mg/dL</span>
            </div>
            {errors.value && <p className="text-rose-500 text-xs mt-1">{errors.value.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
              Meal Context *
            </label>
            <select
              {...register('mealTime')}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-medium text-slate-800 outline-none bg-white focus:border-blue-500"
            >
              <option value="fasting">Fasting (Morning before food)</option>
              <option value="before_meal">Before Meal</option>
              <option value="after_meal">After Meal (2 Hours post food)</option>
              <option value="bedtime">Bedtime</option>
              <option value="random">Random Spot Check</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
              Notes (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Felt slightly dizzy, after morning run"
              {...register('notes')}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs outline-none focus:border-blue-500"
            />
          </div>

          <div className="pt-4 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={logBloodSugarMutation.isPending}
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-md shadow-blue-500/20 disabled:opacity-70"
            >
              {logBloodSugarMutation.isPending ? 'Saving...' : 'Save Log'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LogGlucoseModal;
