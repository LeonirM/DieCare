import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useLogExercise } from '../../hooks/useDashboardData';
import { X, Flame } from 'lucide-react';

const schema = z.object({
  exerciseType: z.string().min(1, 'Exercise type is required'),
  duration: z.coerce.number().min(1, 'Minimum 1 minute'),
  caloriesBurned: z.coerce.number().min(0),
  steps: z.coerce.number().min(0),
  notes: z.string().optional(),
});

const LogExerciseModal = ({ isOpen, onClose }) => {
  const logExerciseMutation = useLogExercise();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      exerciseType: 'Brisk Walking',
      duration: 30,
      caloriesBurned: 140,
      steps: 3500,
      notes: '',
    },
  });

  if (!isOpen) return null;

  const onSubmit = async (data) => {
    try {
      await logExerciseMutation.mutateAsync(data);
      reset();
      onClose();
    } catch (e) {}
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-100 animate-fadeIn">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-orange-50 text-orange-600">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Log Physical Activity</h3>
              <p className="text-xs text-slate-500">Record workout duration, steps & calories</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
              Exercise Type *
            </label>
            <input
              type="text"
              placeholder="e.g. Brisk Walking, Cycling, Yoga"
              {...register('exerciseType')}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-orange-500"
            />
            {errors.exerciseType && <p className="text-rose-500 text-xs mt-1">{errors.exerciseType.message}</p>}
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Duration (Mins) *</label>
              <input
                type="number"
                {...register('duration')}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-orange-500"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Calories Burned</label>
              <input
                type="number"
                {...register('caloriesBurned')}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-orange-500"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Step Count</label>
              <input
                type="number"
                {...register('steps')}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-orange-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
              Notes (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Evening walk in park"
              {...register('notes')}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-orange-500"
            />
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
              disabled={logExerciseMutation.isPending}
              className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-semibold text-xs shadow-md shadow-orange-500/20 disabled:opacity-70"
            >
              {logExerciseMutation.isPending ? 'Saving...' : 'Log Exercise'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LogExerciseModal;
