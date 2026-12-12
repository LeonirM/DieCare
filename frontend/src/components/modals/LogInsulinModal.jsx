import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useLogInsulin } from '../../hooks/useDashboardData';
import { X, Syringe } from 'lucide-react';

const schema = z.object({
  insulinType: z.enum(['rapid', 'short', 'intermediate', 'long']),
  units: z.coerce.number().min(0.5, 'Minimum 0.5 units').max(100, 'Maximum 100 units'),
  timing: z.string().optional().default('Before Meal'),
  notes: z.string().optional(),
});

const LogInsulinModal = ({ isOpen, onClose }) => {
  const logInsulinMutation = useLogInsulin();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      insulinType: 'rapid',
      units: 4,
      timing: 'Before Meal',
      notes: '',
    },
  });

  if (!isOpen) return null;

  const onSubmit = async (data) => {
    try {
      await logInsulinMutation.mutateAsync(data);
      reset();
      onClose();
    } catch (e) {}
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-100 animate-fadeIn">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-teal-50 text-teal-600">
              <Syringe className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Take Insulin</h3>
              <p className="text-xs text-slate-500">Record insulin units & timing</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                Insulin Type *
              </label>
              <select
                {...register('insulinType')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs outline-none bg-white focus:border-teal-500"
              >
                <option value="rapid">Rapid-Acting (Humalog / Novolog)</option>
                <option value="short">Short-Acting (Regular)</option>
                <option value="intermediate">Intermediate (NPH)</option>
                <option value="long">Long-Acting (Lantus / Tresiba)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                Units (U) *
              </label>
              <input
                type="number"
                step="0.5"
                {...register('units')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold outline-none focus:border-teal-500"
              />
              {errors.units && <p className="text-rose-500 text-xs mt-1">{errors.units.message}</p>}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
              Dosing Timing
            </label>
            <input
              type="text"
              placeholder="e.g. 15 mins Before Dinner"
              {...register('timing')}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs outline-none focus:border-teal-500"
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
              disabled={logInsulinMutation.isPending}
              className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs shadow-md shadow-teal-500/20 disabled:opacity-70"
            >
              {logInsulinMutation.isPending ? 'Logging...' : 'Confirm Dosage'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LogInsulinModal;
