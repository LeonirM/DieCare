import React, { useState, useMemo } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar as CalendarIcon, 
  Plus, 
  Clock, 
  Activity,
  Info
} from 'lucide-react';

const readingTypeShortNames = {
  'Fasting': 'Fasting',
  'Before Breakfast': 'Pre-BF',
  'After Breakfast': 'Post-BF',
  'Before Lunch': 'Pre-Lunch',
  'After Lunch': 'Post-Lunch',
  'Before Dinner': 'Pre-Dinner',
  'After Dinner': 'Post-Dinner',
  'Bedtime': 'Bedtime',
  'Random': 'Random',
};

const getStatusBadgeStyle = (value, status) => {
  const val = Number(value);
  if (val < 70 || status === 'Low' || status === 'Critical Low') {
    return 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100';
  }
  if (val > 180 || status === 'High' || status === 'Critical High') {
    return 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100';
  }
  if (val > 140 || status === 'Slightly High') {
    return 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100';
  }
  return 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100';
};

const BloodSugarCalendarView = ({ logs = [], onEdit, onAddLogForDate }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth(); // 0-indexed

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  // Group logs by date string (YYYY-MM-DD)
  const logsByDate = useMemo(() => {
    const map = {};
    logs.forEach((log) => {
      let dateKey = log.date;
      if (!dateKey && log.createdAt) {
        dateKey = log.createdAt.split('T')[0];
      }
      if (dateKey) {
        if (!map[dateKey]) {
          map[dateKey] = [];
        }
        map[dateKey].push(log);
      }
    });
    return map;
  }, [logs]);

  // Generate calendar days matrix
  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0 = Sun
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const prevMonthDays = new Date(year, month, 0).getDate();

    const days = [];

    // Leading empty/prev month cells
    for (let i = firstDayOfMonth - 1; i >= 0; i--) {
      const dayNum = prevMonthDays - i;
      const prevDate = new Date(year, month - 1, dayNum);
      const dateStr = prevDate.toISOString().split('T')[0];
      days.push({
        dayNumber: dayNum,
        dateString: dateStr,
        isCurrentMonth: false,
        isToday: false,
      });
    }

    // Current month cells
    const todayStr = new Date().toISOString().split('T')[0];
    for (let day = 1; day <= daysInMonth; day++) {
      const monthFormatted = String(month + 1).padStart(2, '0');
      const dayFormatted = String(day).padStart(2, '0');
      const dateStr = `${year}-${monthFormatted}-${dayFormatted}`;

      days.push({
        dayNumber: day,
        dateString: dateStr,
        isCurrentMonth: true,
        isToday: dateStr === todayStr,
      });
    }

    // Trailing next month cells to complete 7-column grid rows
    const totalCells = days.length;
    const remainingCells = (7 - (totalCells % 7)) % 7;
    for (let i = 1; i <= remainingCells; i++) {
      const nextDate = new Date(year, month + 1, i);
      const dateStr = nextDate.toISOString().split('T')[0];
      days.push({
        dayNumber: i,
        dateString: dateStr,
        isCurrentMonth: false,
        isToday: false,
      });
    }

    return days;
  }, [year, month]);

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-6">
      {/* Calendar Header Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
            <CalendarIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
              {monthNames[month]} {year}
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Daily blood sugar readings breakdown
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Status Legend */}
          <div className="hidden lg:flex items-center gap-3 mr-4 text-[11px] font-semibold">
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Normal</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> Slightly High</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span> High</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-sky-500"></span> Low</span>
          </div>

          <button
            onClick={handleToday}
            className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
          >
            Today
          </button>
          <div className="flex items-center bg-slate-100 rounded-xl p-1">
            <button
              onClick={handlePrevMonth}
              className="p-1.5 rounded-lg hover:bg-white text-slate-600 transition-colors shadow-2xs"
              title="Previous Month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleNextMonth}
              className="p-1.5 rounded-lg hover:bg-white text-slate-600 transition-colors shadow-2xs"
              title="Next Month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="overflow-x-auto custom-scrollbar">
        <div className="min-w-[700px] md:min-w-full">
          {/* Days of Week Header */}
          <div className="grid grid-cols-7 gap-2 mb-2 text-center">
            {daysOfWeek.map((day, idx) => (
              <div
                key={day}
                className={`py-2 text-xs font-extrabold uppercase tracking-wider ${
                  idx === 0 || idx === 6 ? 'text-rose-400' : 'text-slate-400'
                }`}
              >
                {day}
              </div>
            ))}
          </div>

          {/* Days Grid Cells */}
          <div className="grid grid-cols-7 gap-2">
            {calendarDays.map((cell, index) => {
              const dayLogs = logsByDate[cell.dateString] || [];
              return (
                <div
                  key={`${cell.dateString}-${index}`}
                  className={`min-h-[110px] h-full p-2 sm:p-2.5 rounded-2xl border transition-all flex flex-col justify-between group ${
                    cell.isCurrentMonth
                      ? cell.isToday
                        ? 'bg-blue-50/40 border-blue-300 ring-2 ring-blue-500/20'
                        : 'bg-white border-slate-200/80 hover:border-blue-200'
                      : 'bg-slate-50/40 border-slate-100 opacity-40'
                  }`}
                >
                  {/* Cell Day Number Header */}
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center ${
                        cell.isToday
                          ? 'bg-blue-600 text-white font-extrabold shadow-xs'
                          : cell.isCurrentMonth
                          ? 'text-slate-700'
                          : 'text-slate-400'
                      }`}
                    >
                      {cell.dayNumber}
                    </span>

                    {cell.isCurrentMonth && onAddLogForDate && (
                      <button
                        onClick={() => onAddLogForDate(cell.dateString)}
                        title="Add reading for this date"
                        className="opacity-0 group-hover:opacity-100 hover:opacity-100 p-1 text-slate-400 hover:text-blue-600 rounded-lg transition-all"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Cell Readings List */}
                  <div className="space-y-1 mt-1.5 flex-1 flex flex-col justify-start">
                    {dayLogs.map((log) => {
                      const typeLabel = readingTypeShortNames[log.readingType] || log.readingType;
                      const badgeClass = getStatusBadgeStyle(log.readingValue, log.readingStatus);

                      return (
                        <div
                          key={log._id || `${log.date}-${log.time}`}
                          onClick={() => onEdit && onEdit(log)}
                          title={`${log.readingType} (${log.time || ''}): ${log.readingValue} mg/dL`}
                          className={`p-1.5 rounded-xl border text-[10px] font-semibold transition-all cursor-pointer flex items-center justify-between ${badgeClass}`}
                        >
                          <div className="flex items-center gap-1 truncate">
                            <span className="font-bold text-slate-800">{typeLabel}:</span>
                          </div>
                          <span className="font-extrabold text-[11px] ml-1">
                            {log.readingValue} <span className="text-[8px] font-medium opacity-75">mg/dL</span>
                          </span>
                        </div>
                      );
                    })}

                    {dayLogs.length === 0 && cell.isCurrentMonth && (
                      <div className="h-full min-h-[40px] flex items-center justify-center">
                        <span className="text-[10px] text-slate-300 font-medium italic">No logs</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BloodSugarCalendarView;
