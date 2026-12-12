import React from 'react';
import {
  Flame,
  CheckCircle2,
  Clock,
  Droplets,
  Target,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

const HorizontalTodaySummary = ({ currentDayPlan = {}, targetCalories = 1700, waterGoal = 2.5 }) => {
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
    <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-xs border border-slate-200/80 space-y-4">
      {/* Summary Section Title Bar */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-2xl bg-blue-50 text-blue-600 border border-blue-100">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-900 tracking-tight">
              Today's Metabolic & Diet Summary
            </h3>
            <p className="text-xs text-slate-500 font-medium">Real-time daily glycemic & nutrient tracking</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-black text-blue-800 bg-blue-100/80 px-3 py-1 rounded-full border border-blue-200">
            {pct}% Completed
          </span>
        </div>
      </div>

      {/* 5-Column Horizontal Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {/* Card 1: Consumed Calories */}
        <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/70 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase text-amber-700 tracking-wider block">Consumed</span>
            <span className="text-xl font-black text-amber-950 mt-0.5 block">{consumedCalories} kcal</span>
            <span className="text-[10px] font-bold text-amber-600">Target: {targetCalories} kcal</span>
          </div>
          <div className="p-2.5 rounded-xl bg-amber-100 text-amber-700">
            <Flame className="w-5 h-5" />
          </div>
        </div>

        {/* Card 2: Remaining Calories */}
        <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200/70 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase text-blue-700 tracking-wider block">Remaining</span>
            <span className="text-xl font-black text-blue-950 mt-0.5 block">{remainingCalories} kcal</span>
            <span className="text-[10px] font-bold text-blue-600">Left for today</span>
          </div>
          <div className="p-2.5 rounded-xl bg-blue-100 text-blue-700">
            <Sparkles className="w-5 h-5" />
          </div>
        </div>

        {/* Card 3: Meals Progress Bar */}
        <div className="p-4 rounded-2xl bg-teal-50/70 border border-teal-200/70 flex flex-col justify-between space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase text-teal-700 tracking-wider">Regimen Progress</span>
            <span className="text-xs font-black text-teal-950">{completedCount} / 6 Meals</span>
          </div>
          <div className="h-2 rounded-full bg-teal-200/60 overflow-hidden">
            <div
              className="h-full bg-teal-600 rounded-full transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="text-[10px] font-bold text-teal-600">{6 - completedCount} meals pending</span>
        </div>

        {/* Card 4: Upcoming Scheduled Meal */}
        {nextMeal && (
          <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200/70 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="text-[10px] font-extrabold uppercase text-indigo-700 tracking-wider block">Next Meal</span>
              <h5 className="text-xs font-black text-indigo-950 truncate mt-0.5">
                {nextMeal.meal?.mealName || nextMeal.meal?.food || 'Scheduled Meal'}
              </h5>
              <span className="text-[10px] font-bold text-indigo-600">{nextMeal.label}</span>
            </div>
            <span className="text-2xl shrink-0">{nextMeal.icon}</span>
          </div>
        )}

        {/* Card 5: Hydration Target */}
        <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-200/70 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase text-sky-700 tracking-wider block">Hydration</span>
            <span className="text-xl font-black text-sky-950 mt-0.5 block">{waterGoal} Liters</span>
            <span className="text-[10px] font-bold text-sky-600">Daily Goal</span>
          </div>
          <div className="p-2.5 rounded-xl bg-sky-100 text-sky-700">
            <Droplets className="w-5 h-5" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default HorizontalTodaySummary;
