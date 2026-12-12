import React from 'react';
import { Utensils, Plus, CheckCircle2, Clock } from 'lucide-react';

const TodayMealsWidget = ({ meals = [], onOpenMealModal }) => {
  const mealCategories = [
    { type: 'breakfast', label: 'Breakfast', icon: '🌅' },
    { type: 'lunch', label: 'Lunch', icon: '☀️' },
    { type: 'dinner', label: 'Dinner', icon: '🌙' },
    { type: 'snack', label: 'Snacks', icon: '🍏' },
  ];

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
            <Utensils className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Today's Meals</h3>
            <p className="text-xs text-slate-500">Dietary tracking & macronutrients</p>
          </div>
        </div>

        <button
          onClick={onOpenMealModal}
          className="px-3.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-700 font-bold text-xs flex items-center gap-1 transition-colors border border-amber-100"
        >
          <Plus className="w-3.5 h-3.5" />
          Log Meal
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {mealCategories.map((cat) => {
          const loggedMeal = meals.find((m) => m.mealType === cat.type);
          return (
            <div
              key={cat.type}
              className={`p-4 rounded-2xl border transition-all ${
                loggedMeal
                  ? 'bg-amber-50/40 border-amber-200/70'
                  : 'bg-slate-50/60 border-slate-200/60 border-dashed'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <span>{cat.icon}</span> {cat.label}
                </span>
                {loggedMeal ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                    <CheckCircle2 className="w-3 h-3" /> Logged
                  </span>
                ) : (
                  <span className="text-[10px] text-slate-400 font-medium">Not Logged</span>
                )}
              </div>

              {loggedMeal ? (
                <div>
                  <p className="text-xs font-semibold text-slate-900 line-clamp-1">{loggedMeal.description}</p>
                  <div className="flex items-center gap-3 mt-2 text-[11px] text-slate-500 font-medium">
                    <span>🔥 {loggedMeal.calories} kcal</span>
                    <span>🍞 {loggedMeal.carbs}g C</span>
                    <span>🥩 {loggedMeal.protein}g P</span>
                  </div>
                </div>
              ) : (
                <button
                  onClick={onOpenMealModal}
                  className="text-xs text-amber-600 font-semibold hover:underline mt-1 block"
                >
                  + Add {cat.label} Entry
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TodayMealsWidget;
