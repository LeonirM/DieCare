import React from 'react';

const MacroSummaryCards = ({ summary = {} }) => {
  const totalCalories = summary.calories ?? summary.totalCalories ?? summary.avgCalories ?? 1700;
  const totalProtein = summary.protein ?? summary.totalProtein ?? summary.avgProtein ?? 75;
  const totalCarbs = summary.carbs ?? summary.carbohydrates ?? summary.totalCarbs ?? summary.avgCarbs ?? 160;
  const totalFat = summary.fat ?? summary.totalFat ?? summary.avgFat ?? 45;
  const totalFiber = summary.fiber ?? summary.totalFiber ?? summary.avgFiber ?? 30;
  const waterLiters = summary.waterGoal ?? (summary.waterGoalMl ? summary.waterGoalMl / 1000 : 2.5);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs text-center">
        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">Total Energy</span>
        <h4 className="text-lg sm:text-xl font-black text-slate-900 mt-0.5">{totalCalories}</h4>
        <span className="text-[11px] font-bold text-amber-600">kcal / day</span>
      </div>

      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs text-center">
        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">Protein</span>
        <h4 className="text-lg sm:text-xl font-black text-slate-900 mt-0.5">{totalProtein}g</h4>
        <span className="text-[11px] font-bold text-blue-600">Muscle repair</span>
      </div>

      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs text-center">
        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">Complex Carbs</span>
        <h4 className="text-lg sm:text-xl font-black text-slate-900 mt-0.5">{totalCarbs}g</h4>
        <span className="text-[11px] font-bold text-cyan-600">Slow release</span>
      </div>

      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs text-center">
        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">Healthy Fats</span>
        <h4 className="text-lg sm:text-xl font-black text-slate-900 mt-0.5">{totalFat}g</h4>
        <span className="text-[11px] font-bold text-purple-600">Hormone balance</span>
      </div>

      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs text-center">
        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">Dietary Fiber</span>
        <h4 className="text-lg sm:text-xl font-black text-slate-900 mt-0.5">{totalFiber}g</h4>
        <span className="text-[11px] font-bold text-emerald-600">Optimal GI</span>
      </div>

      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs text-center">
        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">Water Goal</span>
        <h4 className="text-lg sm:text-xl font-black text-slate-900 mt-0.5">{Number(waterLiters).toFixed(1)}L</h4>
        <span className="text-[11px] font-bold text-sky-600">Daily target</span>
      </div>
    </div>
  );
};

export default MacroSummaryCards;
