import React, { useState } from 'react';
import {
  X,
  Clock,
  Flame,
  Activity,
  Sparkles,
  Edit3,
  CheckCircle2,
  XCircle,
  Info,
  ChevronDown,
  ChevronUp,
  Apple,
  Utensils,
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

const MealDetailDrawer = ({
  isOpen,
  onClose,
  mealData, // { date, mealType, meal }
  onCompleteMeal,
  onOpenReplaceModal,
  onOpenEditModal,
}) => {
  const [showAlternative, setShowAlternative] = useState(false);

  if (!isOpen || !mealData) return null;

  const { date, mealType, meal } = mealData;
  if (!meal) return null;

  const icon = MEAL_ICONS[mealType] || '🍲';
  const categoryTitle = MEAL_TITLES[mealType] || mealType;
  const mealName = meal.mealName || meal.name || meal.title || meal.food || 'Healthy Meal';

  const gi = meal.estimatedGlycemicImpact || 'Low';
  const giBadge =
    gi === 'Low'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : gi === 'Medium'
      ? 'bg-amber-50 text-amber-700 border-amber-200'
      : 'bg-rose-50 text-rose-700 border-rose-200';

  const isCompleted = meal.status === 'Completed';
  const isSkipped = meal.status === 'Skipped';

  const servingSize = meal.servingSize || meal.portion || '1 Serving';
  const prepTime = meal.preparationTime || '15 Mins';

  return (
    <div className="fixed inset-0 z-50 overflow-hidden animate-fadeIn">
      {/* Backdrop Overlay */}
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl border-l border-slate-200 flex flex-col justify-between">
          {/* Top Drawer Header */}
          <div className="p-6 bg-slate-900 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 -mt-6 -mr-6 w-32 h-32 bg-emerald-500/20 rounded-full blur-2xl pointer-events-none" />

            <div className="relative z-10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{icon}</span>
                <div>
                  <span className="text-xs font-extrabold uppercase text-emerald-400 tracking-wider">
                    {categoryTitle} • {date}
                  </span>
                  <h3 className="text-xl font-extrabold text-white leading-tight">
                    {mealName}
                  </h3>
                </div>
              </div>

              <button
                onClick={onClose}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Drawer Body Content */}
          <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-800">
            {/* Status & Glycemic Impact Row */}
            <div className="flex items-center justify-between gap-3">
              <span className={`px-3 py-1 rounded-full text-xs font-extrabold border ${giBadge}`}>
                {gi} Glycemic Impact
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => onCompleteMeal(date, mealType, 'Completed')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1 border transition-all ${
                    isCompleted
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-emerald-50 hover:text-emerald-700'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                </button>

                <button
                  onClick={() => onCompleteMeal(date, mealType, 'Skipped')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1 border transition-all ${
                    isSkipped
                      ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-rose-50 hover:text-rose-700'
                  }`}
                >
                  <XCircle className="w-3.5 h-3.5" /> Skipped
                </button>
              </div>
            </div>

            {/* Serving & Prep Metadata */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs text-slate-600">
              <div>
                <span className="text-slate-400 block text-[10px] font-bold uppercase">Serving Size</span>
                <strong className="text-slate-900 text-sm font-black">{servingSize}</strong>
              </div>
              <div className="h-8 w-px bg-slate-200" />
              <div>
                <span className="text-slate-400 block text-[10px] font-bold uppercase">Prep Time</span>
                <strong className="text-slate-900 text-sm font-black flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-emerald-600" /> {prepTime}
                </strong>
              </div>
            </div>

            {/* Macronutrient Breakdown Grid */}
            <div className="space-y-2">
              <h4 className="text-xs font-extrabold uppercase text-slate-400 tracking-wider">
                Macronutrient Profile
              </h4>
              <div className="grid grid-cols-5 gap-2 text-center text-xs">
                <div className="p-2.5 rounded-2xl bg-amber-50 border border-amber-100">
                  <span className="text-[10px] text-amber-700 font-bold uppercase block">Calories</span>
                  <span className="font-black text-amber-900 text-sm mt-0.5 block">{meal.calories || 0}</span>
                  <span className="text-[9px] text-amber-600">kcal</span>
                </div>

                <div className="p-2.5 rounded-2xl bg-blue-50 border border-blue-100">
                  <span className="text-[10px] text-blue-700 font-bold uppercase block">Protein</span>
                  <span className="font-black text-blue-900 text-sm mt-0.5 block">{meal.protein || 0}g</span>
                </div>

                <div className="p-2.5 rounded-2xl bg-cyan-50 border border-cyan-100">
                  <span className="text-[10px] text-cyan-700 font-bold uppercase block">Carbs</span>
                  <span className="font-black text-cyan-900 text-sm mt-0.5 block">{meal.carbohydrates ?? meal.carbs ?? 0}g</span>
                </div>

                <div className="p-2.5 rounded-2xl bg-purple-50 border border-purple-100">
                  <span className="text-[10px] text-purple-700 font-bold uppercase block">Fat</span>
                  <span className="font-black text-purple-900 text-sm mt-0.5 block">{meal.fat || 0}g</span>
                </div>

                <div className="p-2.5 rounded-2xl bg-emerald-50 border border-emerald-100">
                  <span className="text-[10px] text-emerald-700 font-bold uppercase block">Fiber</span>
                  <span className="font-black text-emerald-900 text-sm mt-0.5 block">{meal.fiber || 0}g</span>
                </div>
              </div>
            </div>

            {/* Key Ingredients */}
            {meal.ingredients?.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-extrabold uppercase text-slate-400 tracking-wider">
                  Key Ingredients
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {meal.ingredients.map((ing, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 rounded-xl bg-slate-100 text-slate-800 text-xs font-semibold border border-slate-200/60"
                    >
                      {ing}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Clinical Reason */}
            {meal.reasonRecommended && (
              <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100 text-xs text-indigo-900 space-y-1">
                <span className="font-extrabold text-indigo-700 uppercase tracking-wider text-[10px] flex items-center gap-1">
                  <Info className="w-3.5 h-3.5 text-indigo-600" /> Endocrinologist Note
                </span>
                <p className="leading-relaxed text-indigo-950 font-medium">{meal.reasonRecommended}</p>
              </div>
            )}

            {/* Healthy Alternative Option */}
            {meal.healthyAlternative && (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setShowAlternative(!showAlternative)}
                  className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
                >
                  {showAlternative ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  {showAlternative ? 'Hide Healthy Alternative' : 'View Healthy Alternative Option'}
                </button>

                {showAlternative && (
                  <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-100 text-xs text-emerald-900 animate-fadeIn">
                    <strong className="font-bold text-emerald-800 block mb-0.5">Clinical Alternative Option:</strong>
                    <span>{meal.healthyAlternative}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Drawer Footer Action Bar */}
          <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
            <button
              onClick={() => {
                onClose();
                onOpenReplaceModal(mealType, meal, date);
              }}
              className="flex-1 px-4 py-2.5 rounded-2xl bg-indigo-600 text-white font-bold text-xs hover:bg-indigo-700 transition-colors flex items-center justify-center gap-1.5 shadow-xs"
            >
              <Sparkles className="w-4 h-4 text-amber-300" /> Replace with AI
            </button>

            <button
              onClick={() => {
                onClose();
                onOpenEditModal(mealType, meal, date);
              }}
              className="px-4 py-2.5 rounded-2xl bg-white border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-100 transition-colors flex items-center gap-1.5"
            >
              <Edit3 className="w-4 h-4 text-slate-500" /> Edit Manually
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MealDetailDrawer;
