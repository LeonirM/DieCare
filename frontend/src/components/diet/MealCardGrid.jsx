import React from 'react';
import { Utensils, Sparkles, Flame, Droplet, Layers } from 'lucide-react';

const MealCardGrid = ({ meals = {} }) => {
  const mealTypes = [
    { key: 'breakfast', label: 'Breakfast', icon: '🌅', color: 'from-amber-500 to-orange-500' },
    { key: 'midMorningSnack', label: 'Mid-Morning Snack', icon: '🍎', color: 'from-emerald-500 to-teal-500' },
    { key: 'lunch', label: 'Lunch', icon: '☀️', color: 'from-blue-500 to-indigo-500' },
    { key: 'eveningSnack', label: 'Evening Snack', icon: '☕', color: 'from-purple-500 to-indigo-500' },
    { key: 'dinner', label: 'Dinner', icon: '🌙', color: 'from-slate-700 to-slate-900' },
    { key: 'bedtimeSnack', label: 'Bedtime Snack', icon: '🥛', color: 'from-cyan-500 to-blue-600' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {mealTypes.map(({ key, label, icon, color }) => {
        const item = meals[key] || {
          food: 'Oatmeal / Quinoa Bowl',
          portion: '1 Bowl',
          calories: 250,
          protein: 10,
          carbohydrates: 35,
          fat: 6,
          fiber: 5,
          water: '250ml',
          reason: 'Balanced fiber and protein for glucose control.',
          healthyAlternative: 'Sprouted Salad',
        };

        return (
          <div
            key={key}
            className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-2xl">{icon}</span>
                <span className={`px-2.5 py-0.5 rounded-full text-white text-[10px] font-extrabold uppercase bg-gradient-to-r ${color}`}>
                  {label}
                </span>
              </div>

              <h4 className="text-base font-extrabold text-slate-900 leading-snug">{item.food}</h4>
              <p className="text-xs font-semibold text-slate-500 mt-0.5">Portion: {item.portion}</p>

              {/* Macro Pills */}
              <div className="grid grid-cols-3 gap-2 mt-4">
                <div className="p-2 rounded-xl bg-orange-50 text-orange-700 text-center">
                  <span className="block text-[10px] font-bold uppercase text-orange-400">Calories</span>
                  <span className="text-xs font-extrabold">{item.calories} kcal</span>
                </div>
                <div className="p-2 rounded-xl bg-blue-50 text-blue-700 text-center">
                  <span className="block text-[10px] font-bold uppercase text-blue-400">Protein</span>
                  <span className="text-xs font-extrabold">{item.protein}g</span>
                </div>
                <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700 text-center">
                  <span className="block text-[10px] font-bold uppercase text-emerald-400">Carbs</span>
                  <span className="text-xs font-extrabold">{item.carbohydrates}g</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-500 mt-2 px-1">
                <span>Fat: <strong className="text-slate-700">{item.fat}g</strong></span>
                <span>Fiber: <strong className="text-slate-700">{item.fiber}g</strong></span>
                <span>Water: <strong className="text-slate-700">{item.water}</strong></span>
              </div>

              {/* Clinical Reason */}
              {item.reason && (
                <div className="mt-4 p-3 rounded-2xl bg-slate-50 border border-slate-100 text-xs text-slate-600 leading-relaxed font-medium">
                  <span className="font-bold text-slate-800">Clinical Reason:</span> {item.reason}
                </div>
              )}
            </div>

            {/* Healthy Alternative */}
            {item.healthyAlternative && (
              <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
                <span className="font-semibold text-slate-700">Healthy Option:</span>
                <span className="font-bold text-blue-600">{item.healthyAlternative}</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default MealCardGrid;
