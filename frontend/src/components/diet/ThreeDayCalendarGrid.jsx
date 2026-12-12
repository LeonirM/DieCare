import React, { useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  XCircle,
  Clock,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Info,
} from 'lucide-react';

const MEAL_CONFIG = [
  {
    key: 'breakfast',
    label: 'Breakfast',
    icon: '🥣',
    color: 'bg-blue-50 text-blue-700 border-blue-200',
    indicator: 'bg-blue-500',
    hover: 'hover:border-blue-300 hover:bg-blue-50/40',
  },
  {
    key: 'morningSnack',
    label: 'Morning Snack',
    icon: '🍎',
    color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    indicator: 'bg-emerald-500',
    hover: 'hover:border-emerald-300 hover:bg-emerald-50/40',
  },
  {
    key: 'lunch',
    label: 'Lunch',
    icon: '🥗',
    color: 'bg-amber-50 text-amber-700 border-amber-200',
    indicator: 'bg-amber-500',
    hover: 'hover:border-amber-300 hover:bg-amber-50/40',
  },
  {
    key: 'eveningSnack',
    label: 'Evening Snack',
    icon: '🍵',
    color: 'bg-purple-50 text-purple-700 border-purple-200',
    indicator: 'bg-purple-500',
    hover: 'hover:border-purple-300 hover:bg-purple-50/40',
  },
  {
    key: 'dinner',
    label: 'Dinner',
    icon: '🍲',
    color: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    indicator: 'bg-indigo-500',
    hover: 'hover:border-indigo-300 hover:bg-indigo-50/40',
  },
  {
    key: 'bedtimeSnack',
    label: 'Bedtime Snack',
    icon: '🥛',
    color: 'bg-slate-100 text-slate-700 border-slate-200',
    indicator: 'bg-slate-500',
    hover: 'hover:border-slate-300 hover:bg-slate-100/50',
  },
];

const ThreeDayCalendarGrid = ({
  dailyPlans = [],
  activeDate,
  onSelectMeal,
  onOpenReplaceModal,
}) => {
  // Index of the starting day for 3-day window (0 to max 4)
  const [startIndex, setStartIndex] = useState(0);

  if (!dailyPlans || dailyPlans.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center text-slate-400 text-sm border border-slate-200">
        No diet plan available. Click "Generate New Diet" above.
      </div>
    );
  }

  // Ensure startIndex is valid
  const maxStart = Math.max(0, dailyPlans.length - 3);
  const currentStart = Math.min(startIndex, maxStart);

  // Slice exactly 3 days for the matrix
  const visibleDays = dailyPlans.slice(currentStart, currentStart + 3);

  const handlePrev = () => {
    setStartIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNext = () => {
    setStartIndex((prev) => Math.min(maxStart, prev + 1));
  };

  // Helper for Status Badge
  const renderStatusBadge = (status) => {
    if (status === 'Completed') {
      return (
        <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] font-extrabold flex items-center gap-1">
          <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Completed
        </span>
      );
    }
    if (status === 'Skipped') {
      return (
        <span className="px-2 py-0.5 rounded-md bg-rose-100 text-rose-800 border border-rose-200 text-[10px] font-extrabold flex items-center gap-1">
          <XCircle className="w-3 h-3 text-rose-600" /> Skipped
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold flex items-center gap-1">
        <Clock className="w-3 h-3 text-amber-500" /> Pending
      </span>
    );
  };

  return (
    <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-xs border border-slate-200/80 space-y-5">
      {/* Top Controls: Title & 3-Day Shift Buttons */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-900 tracking-tight">
              3-Day Focused Diet Schedule
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              Showing days {currentStart + 1} to {currentStart + visibleDays.length} of {dailyPlans.length}
            </p>
          </div>
        </div>

        {/* Navigation Arrows */}
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrev}
            disabled={currentStart === 0}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-30 disabled:cursor-not-allowed text-slate-700 font-bold transition-all border border-slate-200"
            title="Previous Days"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <span className="text-xs font-bold text-slate-600 px-2">
            Days {currentStart + 1}–{currentStart + visibleDays.length}
          </span>

          <button
            onClick={handleNext}
            disabled={currentStart >= maxStart}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-30 disabled:cursor-not-allowed text-slate-700 font-bold transition-all border border-slate-200"
            title="Next Days"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 3-Column Day Headers */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {visibleDays.map((dp, idx) => {
          const mealsList = [
            dp.breakfast,
            dp.morningSnack,
            dp.lunch,
            dp.eveningSnack,
            dp.dinner,
            dp.bedtimeSnack,
          ];
          const completedCount = mealsList.filter((m) => m?.status === 'Completed').length;
          const pct = Math.round((completedCount / 6) * 100);
          const isSelected = activeDate === dp.date;

          const parsedDate = new Date(dp.date + 'T00:00:00');
          const dayName = dp.dayName || parsedDate.toLocaleDateString('en-US', { weekday: 'long' });
          const dateNum = parsedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

          return (
            <div
              key={dp.date || idx}
              className={`p-4 rounded-2xl border transition-all ${
                isSelected
                  ? 'bg-gradient-to-br from-blue-600 to-indigo-700 text-white border-blue-600 shadow-md ring-2 ring-blue-500/20'
                  : 'bg-slate-50 text-slate-900 border-slate-200/80'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-xs font-black uppercase tracking-wider ${isSelected ? 'text-blue-100' : 'text-slate-500'}`}>
                  {dayName}
                </span>
                <span className={`text-[11px] font-black px-2 py-0.5 rounded-full ${isSelected ? 'bg-white/20 text-white' : 'bg-slate-200/80 text-slate-700'}`}>
                  {pct}% Completed
                </span>
              </div>

              <div className="mt-1 flex items-baseline justify-between">
                <span className="text-base font-black leading-tight">{dateNum}</span>
                <span className={`text-xs font-bold ${isSelected ? 'text-blue-100' : 'text-blue-700'}`}>
                  {dp.nutritionSummary?.calories || 1650} kcal
                </span>
              </div>

              {/* Progress Bar */}
              <div className={`mt-2.5 h-1.5 rounded-full overflow-hidden ${isSelected ? 'bg-white/20' : 'bg-slate-200'}`}>
                <div
                  className={`h-full transition-all duration-500 ${isSelected ? 'bg-amber-300' : 'bg-blue-500'}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Meal Rows Matrix for 3 Days */}
      <div className="space-y-4 pt-1">
        {MEAL_CONFIG.map((cfg) => (
          <div key={cfg.key} className="space-y-2">
            {/* Meal Category Row Header */}
            <div className="flex items-center gap-2 text-xs font-extrabold text-slate-700 px-1">
              <span className="text-lg">{cfg.icon}</span>
              <span className="uppercase tracking-wider font-black text-xs">{cfg.label}</span>
              <div className={`w-2 h-2 rounded-full ${cfg.indicator}`} />
            </div>

            {/* 3 Day Meal Cells */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {visibleDays.map((dp, dIdx) => {
                const meal = dp[cfg.key] || {};
                const mealName = meal.mealName || meal.name || meal.title || meal.food || 'Healthy Choice';

                return (
                  <div
                    key={`${dp.date}_${cfg.key}`}
                    onClick={() => onSelectMeal(dp.date, cfg.key, meal)}
                    className={`group relative p-4 rounded-2xl border transition-all cursor-pointer bg-white ${cfg.hover} border-slate-200/80 shadow-2xs flex flex-col justify-between space-y-3`}
                  >
                    {/* Top Row: Icon badge & Replace button */}
                    <div className="flex items-center justify-between gap-2">
                      <span className={`px-2 py-0.5 rounded-lg text-xs font-extrabold border ${cfg.color}`}>
                        {cfg.icon} {cfg.label}
                      </span>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenReplaceModal(cfg.key, meal, dp.date);
                        }}
                        className="px-2.5 py-1 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 text-xs font-bold flex items-center gap-1 transition-all opacity-90 group-hover:opacity-100"
                        title="Replace meal with AI"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-indigo-600" /> Replace (AI)
                      </button>
                    </div>

                    {/* Meal Name */}
                    <div>
                      <h4 className="text-sm font-black text-slate-900 group-hover:text-blue-700 transition-colors leading-snug">
                        {mealName}
                      </h4>
                      <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                        Serving: {meal.servingSize || '1 Serving'}
                      </p>
                    </div>

                    {/* Bottom Row: Status Badge & Calories */}
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                      {renderStatusBadge(meal.status)}
                      <span className="font-bold text-amber-700">
                        {meal.calories ? `${meal.calories} kcal` : ''}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ThreeDayCalendarGrid;
