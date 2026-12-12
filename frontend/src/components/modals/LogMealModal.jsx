import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useLogMeal } from '../../hooks/useDashboardData';
import { X, Utensils } from 'lucide-react';

const schema = z.object({
  mealType: z.enum(['breakfast', 'lunch', 'dinner', 'snack']),
  description: z.string().min(1, 'Meal description is required'),
  calories: z.coerce.number().min(0),
  protein: z.coerce.number().min(0),
  carbs: z.coerce.number().min(0),
  fat: z.coerce.number().min(0),
});

const LogMealModal = ({ isOpen, onClose }) => {
  const logMealMutation = useLogMeal();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      mealType: 'lunch',
      description: '',
      calories: 450,
      protein: 25,
      carbs: 40,
      fat: 12,
    },
  });

  if (!isOpen) return null;

  const onSubmit = async (data) => {
    try {
      await logMealMutation.mutateAsync(data);
      reset();
      onClose();
    } catch (e) {}
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-100 animate-fadeIn">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600">
              <Utensils className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Log Meal</h3>
              <p className="text-xs text-slate-500">Record food items & macronutrient breakdown</p>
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
                Meal Category *
              </label>
              <select
                {...register('mealType')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium outline-none bg-white focus:border-amber-500"
              >
                <option value="breakfast">Breakfast</option>
                <option value="lunch">Lunch</option>
                <option value="dinner">Dinner</option>
                <option value="snack">Snack</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                Calories (kcal)
              </label>
              <input
                type="number"
                {...register('calories')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
              Food Description *
            </label>
            <input
              type="text"
              placeholder="e.g. Grilled Chicken Salad with Olive Oil Dressing"
              {...register('description')}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs outline-none focus:border-amber-500"
            />
            {errors.description && <p className="text-rose-500 text-xs mt-1">{errors.description.message}</p>}
          </div>

          {/* Macronutrients Grid */}
          <div className="grid grid-cols-3 gap-3 pt-2">
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Carbs (g)</label>
              <input
                type="number"
                {...register('carbs')}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Protein (g)</label>
              <input
                type="number"
                {...register('protein')}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Fat (g)</label>
              <input
                type="number"
                {...register('fat')}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs outline-none focus:border-amber-500"
              />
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
              disabled={logMealMutation.isPending}
              className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs shadow-md shadow-amber-500/20 disabled:opacity-70"
            >
              {logMealMutation.isPending ? 'Logging...' : 'Save Meal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LogMealModal;
