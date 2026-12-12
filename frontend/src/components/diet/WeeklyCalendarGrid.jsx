import React from 'react';
import {
  Sparkles,
  CheckCircle2,
  XCircle,
  Clock,
  RefreshCw,
  Flame,
  ChevronRight,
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

const WeeklyCalendarGrid = ({
  dailyPlans = [],
  activeDate,
  onSelectMeal,
  onOpenReplaceModal,
  viewMode = 'weekly', // 'weekly' | 'daily' | 'today'
}) => {
  if (!dailyPlans || dailyPlans.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center text-slate-400 text-sm border border-slate-200">
        No weekly diet plan available. Click "Generate 7-Day Diet" above.
      </div>
    );
  }

  // Helper to render Status Badge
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
    <div className="bg-white rounded-3xl p-4 sm:p-6 shadow-xs border border-slate-200/80 space-y-4">
      {/* 7-Column Grid Container */}
      <div className="overflow-x-auto pb-2 scrollbar-thin">
        <div className="min-w-[980px]">
          {/* Day Headers Row */}
          <div className="grid grid-cols-7 gap-3 mb-4">
            {dailyPlans.map((dp, idx) => {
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
              const dayShort = parsedDate.toLocaleDateString('en-US', { weekday: 'short' });
              const dateNum = parsedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

              return (
                <div
                  key={dp.date || idx}
                  className={`p-3 rounded-2xl border transition-all ${
                    isSelected
                      ? 'bg-gradient-to-br from-emerald-600 to-teal-700 text-white border-emerald-600 shadow-md ring-2 ring-emerald-500/20'
                      : 'bg-slate-50/80 text-slate-800 border-slate-200/80'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-[11px] font-extrabold uppercase ${isSelected ? 'text-emerald-100' : 'text-slate-400'}`}>
                      {dayShort}
                    </span>
                    <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-full ${isSelected ? 'bg-white/20 text-white' : 'bg-slate-200/70 text-slate-600'}`}>
                      {pct}%
                    </span>
                  </div>

                  <div className="mt-1">
                    <span className="text-sm font-black block leading-tight">{dateNum}</span>
                    <span className={`text-[10px] font-medium block mt-0.5 ${isSelected ? 'text-emerald-100' : 'text-slate-500'}`}>
                      {dp.nutritionSummary?.calories || 1600} kcal
                    </span>
                  </div>

                  {/* Day Progress Mini Bar */}
                  <div className={`mt-2 h-1 rounded-full overflow-hidden ${isSelected ? 'bg-white/20' : 'bg-slate-200'}`}>
                    <div
                      className={`h-full transition-all duration-500 ${isSelected ? 'bg-amber-300' : 'bg-emerald-500'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Meal Rows Matrix */}
          <div className="space-y-3">
            {MEAL_CONFIG.map((cfg) => (
              <div key={cfg.key} className="space-y-1.5">
                {/* Row Header Label */}
                <div className="flex items-center gap-2 text-xs font-bold text-slate-600 px-1 pt-1">
                  <span className="text-base">{cfg.icon}</span>
                  <span className="uppercase tracking-wider font-extrabold text-[11px]">{cfg.label}</span>
                  <div className={`w-2 h-2 rounded-full ${cfg.indicator}`} />
                </div>

                {/* 7 Day Meal Cells */}
                <div className="grid grid-cols-7 gap-3">
                  {dailyPlans.map((dp, dIdx) => {
                    const meal = dp[cfg.key] || {};
                    const mealName = meal.mealName || meal.name || meal.title || meal.food || 'Healthy Choice';

                    return (
                      <div
                        key={`${dp.date}_${cfg.key}`}
                        onClick={() => onSelectMeal(dp.date, cfg.key, meal)}
                        className={`group relative p-3 rounded-2xl border transition-all cursor-pointer bg-white ${cfg.hover} border-slate-200/80 shadow-2xs flex flex-col justify-between min-h-[110px]`}
                      >
                        {/* Top Indicator & Replace AI trigger */}
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <span className={`px-1.5 py-0.5 rounded-md text-[9px] font-extrabold border ${cfg.color}`}>
                            {cfg.icon}
                          </span>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenReplaceModal(cfg.key, meal, dp.date);
                            }}
                            className="p-1 rounded-lg bg-indigo-50 text-indigo-600 opacity-0 group-hover:opacity-100 hover:bg-indigo-100 transition-all"
                            title="Replace meal with AI"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Meal Name */}
                        <h5 className="text-xs font-bold text-slate-800 line-clamp-2 leading-snug group-hover:text-emerald-700 transition-colors">
                          {mealName}
                        </h5>

                        {/* Bottom Status & Portion */}
                        <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between">
                          {renderStatusBadge(meal.status)}
                          <span className="text-[10px] text-slate-400 font-semibold group-hover:text-slate-600">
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
      </div>
    </div>
  );
};

export default WeeklyCalendarGrid;
