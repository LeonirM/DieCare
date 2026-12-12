import React, { useState } from 'react';
import { X, Sparkles, RefreshCw } from 'lucide-react';
import { useReplaceMeal } from '../../hooks/useDietPlannerData';

const ReplaceMealModal = ({ isOpen, onClose, dateStr, mealType, currentMeal }) => {
  const replaceMealMutation = useReplaceMeal();
  const [reason, setReason] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    await replaceMealMutation.mutateAsync({
      date: dateStr,
      mealType,
      replacementReason: reason || 'Patient requested alternative option',
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-indigo-50 text-indigo-600">
              <Sparkles className="w-5 h-5 text-indigo-500" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">Replace Meal (AI)</h3>
              <p className="text-xs text-slate-500 capitalize">{mealType} - {dateStr}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs">
          <span className="text-slate-400 font-bold uppercase block text-[10px]">Current Meal</span>
          <span className="text-slate-900 font-bold text-sm block mt-0.5">{currentMeal?.mealName || 'Current Meal'}</span>
          <span className="text-slate-500 block mt-1">{currentMeal?.calories} kcal • {currentMeal?.protein}g Protein • {currentMeal?.carbohydrates}g Carbs</span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Why do you want to replace this meal? (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Want Upma instead of Oats, Out of Paneer"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-semibold focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={replaceMealMutation.isPending}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold shadow-md hover:bg-indigo-700 flex items-center gap-2 disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              {replaceMealMutation.isPending ? 'Generating Alternative...' : 'Regenerate Single Meal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReplaceMealModal;
