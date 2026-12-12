import React from 'react';
import { Calendar, CheckCircle, Clock } from 'lucide-react';

const WeeklyCalendarHeader = ({ dailyPlans = [], activeDate, onSelectDate }) => {
  return (
    <div className="bg-white rounded-3xl p-4 sm:p-6 shadow-sm border border-slate-200/80 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-emerald-600" />
          <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">
            7-Day Weekly Diet Schedule
          </h3>
        </div>
        <span className="text-xs text-slate-500 font-semibold hidden sm:block">
          Select date to view & manage meals
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
        {dailyPlans.map((dp, idx) => {
          const isSelected = activeDate === dp.date;

          // Calculate completion percentage for the day
          const mealsList = [dp.breakfast, dp.morningSnack, dp.lunch, dp.eveningSnack, dp.dinner, dp.bedtimeSnack];
          const completedCount = mealsList.filter((m) => m?.status === 'Completed').length;
          const pct = Math.round((completedCount / 6) * 100);

          // Parse date representation (e.g. "2026-08-05")
          const parsedDate = new Date(dp.date + 'T00:00:00');
          const dayShortStr = parsedDate.toLocaleDateString('en-US', { weekday: 'short' });
          const monthShortStr = parsedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

          return (
            <button
              key={dp.date || idx}
              onClick={() => onSelectDate(dp.date)}
              className={`p-3 rounded-2xl border text-left transition-all relative overflow-hidden group ${
                isSelected
                  ? 'bg-gradient-to-b from-emerald-600 to-teal-700 text-white border-emerald-600 shadow-md ring-2 ring-emerald-500/30'
                  : 'bg-slate-50 text-slate-800 border-slate-200/80 hover:bg-slate-100 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-[11px] font-extrabold uppercase ${isSelected ? 'text-emerald-100' : 'text-slate-400'}`}>
                  {dayShortStr}
                </span>
                {completedCount === 6 && (
                  <CheckCircle className={`w-3.5 h-3.5 ${isSelected ? 'text-amber-300' : 'text-emerald-600'}`} />
                )}
              </div>

              <div className="mt-1">
                <span className="text-sm font-black block leading-tight">{monthShortStr}</span>
                <span className={`text-[10px] font-semibold block mt-0.5 ${isSelected ? 'text-emerald-100' : 'text-slate-500'}`}>
                  {completedCount}/6 Meals ({pct}%)
                </span>
              </div>

              {/* Progress Mini Bar */}
              <div className={`mt-2 h-1 rounded-full overflow-hidden ${isSelected ? 'bg-white/20' : 'bg-slate-200'}`}>
                <div
                  className={`h-full transition-all duration-500 ${isSelected ? 'bg-amber-300' : 'bg-emerald-500'}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default WeeklyCalendarHeader;
