import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useLogWeight } from '../../hooks/useDashboardData';
import { X, Scale } from 'lucide-react';

const schema = z.object({
  weight: z.coerce.number().min(2, 'Minimum 2 kg').max(500, 'Maximum 500 kg'),
  notes: z.string().optional(),
});

const LogWeightModal = ({ isOpen, onClose }) => {
  const logWeightMutation = useLogWeight();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      weight: 70,
      notes: '',
    },
  });

  if (!isOpen) return null;

  const onSubmit = async (data) => {
    try {
      await logWeightMutation.mutateAsync(data);
      reset();
      onClose();
    } catch (e) {}
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-100 animate-fadeIn">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Log Weight</h3>
              <p className="text-xs text-slate-500">Record current body weight entry</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
              Weight (kg) *
            </label>
            <div className="relative">
              <input
                type="number"
                step="0.1"
                {...register('weight')}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-lg font-bold text-slate-900 outline-none focus:border-indigo-500"
              />
              <span className="absolute right-4 top-3.5 text-xs font-bold text-slate-400">kg</span>
            </div>
            {errors.weight && <p className="text-rose-500 text-xs mt-1">{errors.weight.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
              Notes (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Morning weighing after fasting"
              {...register('notes')}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs outline-none focus:border-indigo-500"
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
              disabled={logWeightMutation.isPending}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-md shadow-indigo-500/20 disabled:opacity-70"
            >
              {logWeightMutation.isPending ? 'Saving...' : 'Save Weight'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LogWeightModal;
