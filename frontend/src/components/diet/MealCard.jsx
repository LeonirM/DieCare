import React, { useState } from 'react';
import {
  Clock,
  Flame,
  Activity,
  Sparkles,
  Edit3,
  CheckCircle2,
  XCircle,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Info,
} from 'lucide-react';

const MEAL_ICONS = {
  breakfast: '🥣',
  morningSnack: '🍎',
  lunch: '🥗',
  eveningSnack: '🍵',
  dinner: '🍲',
  bedtimeSnack: '🥛',
};

const MEAL_TITLES = {
  breakfast: 'Breakfast',
  morningSnack: 'Morning Snack',
  lunch: 'Lunch',
  eveningSnack: 'Evening Snack',
  dinner: 'Dinner',
  bedtimeSnack: 'Bedtime Snack',
};

const MealCard = ({
  mealType,
  meal,
  onCompleteMeal,
  onOpenReplaceModal,
  onOpenEditModal,
}) => {
  const [showAlternative, setShowAlternative] = useState(false);

  if (!meal) return null;

  const icon = MEAL_ICONS[mealType] || '🍲';
  const title = MEAL_TITLES[mealType] || mealType;

  const gi = meal.estimatedGlycemicImpact || 'Low';
  const giBadge =
    gi === 'Low'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : gi === 'Medium'
      ? 'bg-amber-50 text-amber-700 border-amber-200'
      : 'bg-rose-50 text-rose-700 border-rose-200';

  const isCompleted = meal.status === 'Completed';
  const isSkipped = meal.status === 'Skipped';

  const mealName = meal.mealName || meal.name || meal.title || meal.food || 'Meal Item';
  const servingSize = meal.servingSize || meal.portion || '1 Serving';
  const carbs = meal.carbohydrates ?? meal.carbs ?? 0;

  return (
    <div
      className={`bg-white rounded-3xl p-5 sm:p-6 border transition-all shadow-xs relative overflow-hidden ${
        isCompleted
          ? 'border-emerald-300 ring-2 ring-emerald-500/10'
          : isSkipped
          ? 'border-slate-200 opacity-75'
          : 'border-slate-200/90 hover:border-slate-300 hover:shadow-sm'
      }`}
    >
      {/* Top Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-2xl shrink-0 shadow-xs">
            {icon}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">
                {title}
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${giBadge}`}>
                {gi} Glycemic Impact
              </span>
            </div>
            <h4 className="text-base font-bold text-slate-900 leading-snug mt-0.5">
              {mealName}
            </h4>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 self-end sm:self-center">
          <button
            onClick={() => onOpenReplaceModal(mealType, meal)}
            className="px-3 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 text-xs font-bold flex items-center gap-1.5 transition-colors"
            title="Replace Meal with AI"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-500" /> Replace (AI)
          </button>

          <button
            onClick={() => onOpenEditModal(mealType, meal)}
            className="p-1.5 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 text-xs font-bold transition-colors"
            title="Edit Meal Manually"
          >
            <Edit3 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Serving & Preparation Info */}
      <div className="py-3 flex flex-wrap items-center justify-between text-xs text-slate-500 gap-2 border-b border-slate-100/80">
        <div className="flex items-center gap-3">
          <span>
            <strong className="text-slate-700">Serving:</strong> {servingSize}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            {meal.preparationTime || '15 Mins'}
          </span>
        </div>

        {/* Status Radio Buttons */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => onCompleteMeal(mealType, 'Completed')}
            className={`px-2.5 py-1 rounded-lg text-xs font-extrabold flex items-center gap-1 border transition-all ${
              isCompleted
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-emerald-50 hover:text-emerald-700'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" /> Completed
          </button>

          <button
            onClick={() => onCompleteMeal(mealType, 'Skipped')}
            className={`px-2.5 py-1 rounded-lg text-xs font-extrabold flex items-center gap-1 border transition-all ${
              isSkipped
                ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-rose-50 hover:text-rose-700'
            }`}
          >
            <XCircle className="w-3.5 h-3.5" /> Skipped
          </button>
        </div>
      </div>

      {/* Ingredients List */}
      {meal.ingredients?.length > 0 && (
        <div className="py-3">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1.5">
            Key Ingredients
          </span>
          <div className="flex flex-wrap gap-1.5">
            {meal.ingredients.map((ing, idx) => (
              <span
                key={idx}
                className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold"
              >
                {ing}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Nutrition Badges Grid */}
      <div className="pt-2 grid grid-cols-5 gap-2 text-center text-xs">
        <div className="p-2 rounded-2xl bg-amber-50/70 border border-amber-100">
          <span className="text-[10px] text-amber-700 font-extrabold uppercase block">Calories</span>
          <span className="font-black text-amber-900 text-sm mt-0.5 block">{meal.calories} kcal</span>
        </div>

        <div className="p-2 rounded-2xl bg-blue-50/70 border border-blue-100">
          <span className="text-[10px] text-blue-700 font-extrabold uppercase block">Protein</span>
          <span className="font-black text-blue-900 text-sm mt-0.5 block">{meal.protein}g</span>
        </div>

        <div className="p-2 rounded-2xl bg-cyan-50/70 border border-cyan-100">
          <span className="text-[10px] text-cyan-700 font-extrabold uppercase block">Carbs</span>
          <span className="font-black text-cyan-900 text-sm mt-0.5 block">{carbs}g</span>
        </div>

        <div className="p-2 rounded-2xl bg-purple-50/70 border border-purple-100">
          <span className="text-[10px] text-purple-700 font-extrabold uppercase block">Fat</span>
          <span className="font-black text-purple-900 text-sm mt-0.5 block">{meal.fat}g</span>
        </div>

        <div className="p-2 rounded-2xl bg-emerald-50/70 border border-emerald-100">
          <span className="text-[10px] text-emerald-700 font-extrabold uppercase block">Fiber</span>
          <span className="font-black text-emerald-900 text-sm mt-0.5 block">{meal.fiber}g</span>
        </div>
      </div>

      {/* Reason Recommended Callout */}
      {meal.reasonRecommended && (
        <div className="mt-4 p-3 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600 flex items-start gap-2">
          <Info className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
          <div>
            <strong className="text-slate-800">Why Recommended:</strong> {meal.reasonRecommended}
          </div>
        </div>
      )}

      {/* Healthy Alternative Accordion */}
      {meal.healthyAlternative && (
        <div className="mt-3">
          <button
            type="button"
            onClick={() => setShowAlternative(!showAlternative)}
            className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
          >
            {showAlternative ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            {showAlternative ? 'Hide Healthy Alternative' : 'View Healthy Alternative Option'}
          </button>

          {showAlternative && (
            <div className="mt-2 p-3 rounded-2xl bg-emerald-50/50 border border-emerald-100 text-xs text-emerald-900 animate-fadeIn">
              <strong className="font-bold">Alternative Option:</strong> {meal.healthyAlternative}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MealCard;
