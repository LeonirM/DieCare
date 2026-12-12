import React from 'react';
import {
  Flame,
  CheckCircle2,
  Clock,
  Droplets,
  TrendingUp,
  Target,
  ArrowRight,
} from 'lucide-react';

const DietSidebar = ({ currentDayPlan = {}, targetCalories = 1700, waterGoal = 2.5 }) => {
  const mealsList = [
    { key: 'breakfast', label: 'Breakfast', icon: '🥣', meal: currentDayPlan.breakfast },
    { key: 'morningSnack', label: 'Morning Snack', icon: '🍎', meal: currentDayPlan.morningSnack },
    { key: 'lunch', label: 'Lunch', icon: '🥗', meal: currentDayPlan.lunch },
    { key: 'eveningSnack', label: 'Evening Snack', icon: '🍵', meal: currentDayPlan.eveningSnack },
    { key: 'dinner', label: 'Dinner', icon: '🍲', meal: currentDayPlan.dinner },
    { key: 'bedtimeSnack', label: 'Bedtime Snack', icon: '🥛', meal: currentDayPlan.bedtimeSnack },
  ];

  const completedMeals = mealsList.filter((m) => m.meal?.status === 'Completed');
  const completedCount = completedMeals.length;
  const consumedCalories = completedMeals.reduce((sum, m) => sum + (m.meal?.calories || 0), 0);
  const remainingCalories = Math.max(0, targetCalories - consumedCalories);
  const pct = Math.round((completedCount / 6) * 100);

  // Find next pending meal
  const nextMeal = mealsList.find((m) => m.meal?.status !== 'Completed' && m.meal?.status !== 'Skipped') || mealsList[0];

  return (
    <div className="space-y-6 sticky top-6">
      {/* Today's Clinical Summary Card */}
      <div className="bg-white rounded-3xl p-6 shadow-xs border border-slate-200/80 space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <Target className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900">Today's Summary</h3>
              <p className="text-[11px] text-slate-500 font-medium">Glycemic & Nutrition progress</p>
            </div>
          </div>
          <span className="text-xs font-black text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
            {pct}% Done
          </span>
        </div>

        {/* Calories Consumed vs Remaining */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-100">
            <span className="text-[10px] font-extrabold uppercase text-amber-700 block">Consumed</span>
            <span className="text-lg font-black text-amber-950 mt-0.5 block">{consumedCalories}</span>
            <span className="text-[10px] font-semibold text-amber-600">of {targetCalories} kcal</span>
          </div>

          <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-100">
            <span className="text-[10px] font-extrabold uppercase text-emerald-700 block">Remaining</span>
            <span className="text-lg font-black text-emerald-950 mt-0.5 block">{remainingCalories}</span>
            <span className="text-[10px] font-semibold text-emerald-600">kcal left today</span>
          </div>
        </div>

        {/* Meals Completed Progress Gauge */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-slate-600">Meals Completed</span>
            <span className="text-slate-900 font-black">{completedCount} / 6 Meals</span>
          </div>

          <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {/* Next Scheduled Meal Card */}
        {nextMeal && (
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">
              <span>Next Scheduled Meal</span>
              <span className="text-emerald-700 font-extrabold bg-emerald-100/80 px-2 py-0.5 rounded-md">
                Upcoming
              </span>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <span className="text-2xl">{nextMeal.icon}</span>
              <div>
                <span className="text-[10px] font-extrabold text-slate-400 uppercase">{nextMeal.label}</span>
                <h5 className="text-xs font-black text-slate-900 leading-tight">
                  {nextMeal.meal?.mealName || nextMeal.meal?.food || 'Scheduled Meal'}
                </h5>
              </div>
            </div>
          </div>
        )}

        {/* Water Intake Quick Target */}
        <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-100 text-blue-600">
              <Droplets className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase text-blue-600 block">Hydration Target</span>
              <strong className="text-xs font-black text-blue-950">{waterGoal} Liters Daily</strong>
            </div>
          </div>
          <span className="text-[11px] font-bold text-blue-700 bg-white px-2.5 py-1 rounded-xl border border-blue-200 shadow-2xs">
            2.5L Goal
          </span>
        </div>
      </div>
    </div>
  );
};

export default DietSidebar;
