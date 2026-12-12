import React, { useState, useMemo } from 'react';
import toast from 'react-hot-toast';
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar as CalendarIcon, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  Clock,
  Syringe,
  Plus
} from 'lucide-react';

const getTimeInMinutes = (timeStr) => {
  if (!timeStr) return 0;
  const match = timeStr.match(/(\d+):(\d+)\s*(AM|PM)?/i);
  if (!match) return 0;
  let hrs = parseInt(match[1], 10);
  const mins = parseInt(match[2], 10);
  const ampm = match[3]?.toUpperCase();
  if (ampm === 'PM' && hrs < 12) hrs += 12;
  if (ampm === 'AM' && hrs === 12) hrs = 0;
  return hrs * 60 + mins;
};

const InsulinScheduleCalendarView = ({ 
  schedules = [], 
  logs = [], 
  onSelectDoseForLog,
  onSelectDayForHistory,
  onCreateSchedule 
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const handlePrevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const handleNextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const handleToday = () => setCurrentDate(new Date());

  // Filter active schedules
  const activeSchedules = useMemo(() => {
    return schedules.filter((s) => s.status !== 'Inactive' && s.status !== 'Archived');
  }, [schedules]);

  // Index logs by `date` + `insulinScheduleId` (and fallback `date` + `insulinName` + `time`)
  const logsMap = useMemo(() => {
    const map = {};
    logs.forEach((log) => {
      const dateKey = log.date || (log.recordedAt ? log.recordedAt.split('T')[0] : null);
      if (dateKey) {
        if (log.insulinScheduleId) {
          map[`${dateKey}_${log.insulinScheduleId}`] = log;
        }
        if (log.insulinName && (log.scheduledTime || log.timing)) {
          const timeTag = log.scheduledTime || log.timing;
          map[`${dateKey}_${log.insulinName}_${timeTag}`] = log;
        }
      }
    });
    return map;
  }, [logs]);

  // Helper to calculate status for a schedule item on a date
  const computeItemStatus = (schedule, dateStr) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const keyBySched = `${dateStr}_${schedule._id}`;
    const keyByNameAndTime = `${dateStr}_${schedule.insulinName}_${schedule.injectionTime}`;
    const keyByNameAndTiming = `${dateStr}_${schedule.insulinName}_${schedule.mealTiming}`;
    const log = logsMap[keyBySched] || logsMap[keyByNameAndTime] || logsMap[keyByNameAndTiming];

    if (log) {
      return {
        status: log.status, // 'Taken', 'Skipped', 'Missed'
        logEntry: log,
        unitsTaken: log.units,
        loggedTimestamp: log.recordedAt || log.createdAt,
      };
    }

    // No log exists
    if (dateStr < todayStr) {
      return {
        status: 'Missed',
        logEntry: null,
        unitsTaken: 0,
        loggedTimestamp: null,
      };
    }

    if (dateStr === todayStr) {
      // Check if scheduled time passed today
      const now = new Date();
      const currentMinutes = now.getHours() * 60 + now.getMinutes();

      let scheduledMinutes = 1440; // Default end of day
      const timeMatch = schedule.injectionTime?.match(/(\d+):(\d+)\s*(AM|PM)?/i);
      if (timeMatch) {
        let hrs = parseInt(timeMatch[1], 10);
        const mins = parseInt(timeMatch[2], 10);
        const ampm = timeMatch[3]?.toUpperCase();
        if (ampm === 'PM' && hrs < 12) hrs += 12;
        if (ampm === 'AM' && hrs === 12) hrs = 0;
        scheduledMinutes = hrs * 60 + mins;
      }

      // If more than 30 mins past scheduled time without log -> Missed
      if (currentMinutes > scheduledMinutes + 60) {
        return {
          status: 'Missed',
          logEntry: null,
          unitsTaken: 0,
          loggedTimestamp: null,
        };
      }
    }

    return {
      status: 'Pending',
      logEntry: null,
      unitsTaken: schedule.doseUnits,
      loggedTimestamp: null,
    };
  };

  // Generate calendar days grid
  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();

    const days = [];

    // Prev month padding cells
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

    // Next month padding cells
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
          <div className="p-2.5 rounded-xl bg-cyan-600 text-white shadow-sm">
            <CalendarIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
              {monthNames[month]} {year}
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Daily repeating insulin schedule & status timeline
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Calendar Status Legend */}
          <div className="hidden lg:flex items-center gap-3 mr-2 text-[11px] font-bold">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> 🟢 Taken</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span> 🟡 Pending</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span> 🔴 Missed</span>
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
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleNextMonth}
              className="p-1.5 rounded-lg hover:bg-white text-slate-600 transition-colors shadow-2xs"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="overflow-x-auto custom-scrollbar">
        <div className="min-w-[700px] md:min-w-full">
          {/* Weekday Labels */}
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

          {/* Month Day Cells */}
          <div className="grid grid-cols-7 gap-2">
            {calendarDays.map((cell, index) => {
              // Calculate repeating insulin schedule status for this day
              const dayScheduleItems = activeSchedules.map((sched) => {
                const statusInfo = computeItemStatus(sched, cell.dateString);
                return {
                  ...sched,
                  dateString: cell.dateString,
                  computedStatus: statusInfo.status,
                  unitsLog: statusInfo.unitsTaken,
                  loggedTimestamp: statusInfo.loggedTimestamp,
                  logEntry: statusInfo.logEntry,
                };
              });

              // Sort in ascending order as per scheduled time
              dayScheduleItems.sort((a, b) => 
                getTimeInMinutes(a.injectionTime || a.scheduledTime) - getTimeInMinutes(b.injectionTime || b.scheduledTime)
              );

              return (
                <div
                  key={`${cell.dateString}-${index}`}
                  onClick={() => {
                    if (onSelectDayForHistory) {
                      onSelectDayForHistory({
                        dateString: cell.dateString,
                        items: dayScheduleItems,
                      });
                    }
                  }}
                  className={`min-h-[110px] h-full p-2 sm:p-2.5 rounded-2xl border transition-all flex flex-col justify-between cursor-pointer group ${
                    cell.isCurrentMonth
                      ? cell.isToday
                        ? 'bg-cyan-50/30 border-cyan-300 ring-2 ring-cyan-500/20'
                        : 'bg-white border-slate-200/80 hover:border-cyan-300 shadow-2xs'
                      : 'bg-slate-50/40 border-slate-100 opacity-40'
                  }`}
                >
                  {/* Cell Header (Day Number) */}
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center ${
                        cell.isToday
                          ? 'bg-cyan-600 text-white font-extrabold shadow-xs'
                          : cell.isCurrentMonth
                          ? 'text-slate-800'
                          : 'text-slate-400'
                      }`}
                    >
                      {cell.dayNumber}
                    </span>

                    {cell.isCurrentMonth && (
                      <span className="text-[10px] text-slate-400 font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                        View Log
                      </span>
                    )}
                  </div>

                  {/* Scheduled Items for this day */}
                  <div className="space-y-1.5 mt-2 flex-1 flex flex-col justify-start">
                    {dayScheduleItems.length === 0 && cell.isCurrentMonth ? (
                      <div className="h-full min-h-[40px] flex items-center justify-center">
                        <span className="text-[10px] text-slate-300 font-medium italic">No schedule</span>
                      </div>
                    ) : (
                      dayScheduleItems.map((item) => {
                        let statusStyle = 'bg-amber-50 text-amber-800 border-amber-200/80';
                        let dotIcon = '🟡';

                        if (item.computedStatus === 'Taken') {
                          statusStyle = 'bg-emerald-50 text-emerald-800 border-emerald-200';
                          dotIcon = '🟢';
                        } else if (item.computedStatus === 'Missed') {
                          statusStyle = 'bg-rose-50 text-rose-800 border-rose-200';
                          dotIcon = '🔴';
                        } else if (item.computedStatus === 'Skipped') {
                          statusStyle = 'bg-slate-100 text-slate-600 border-slate-200';
                          dotIcon = '⚪';
                        }

                        return (
                          <div
                            key={item._id}
                            onClick={(e) => {
                              e.stopPropagation();
                              const todayStr = new Date().toISOString().split('T')[0];
                              if (cell.dateString > todayStr) {
                                toast.error('Cannot mark insulin dose for future dates');
                                return;
                              }
                              if (onSelectDoseForLog) {
                                onSelectDoseForLog(item);
                              }
                            }}
                            className={`p-1.5 rounded-xl border text-[10px] font-bold transition-all hover:scale-[1.02] flex items-center justify-between ${statusStyle}`}
                            title={`${item.insulinName} (${item.injectionTime}) - Status: ${item.computedStatus}`}
                          >
                            <div className="flex items-center gap-1 truncate">
                              <span>{dotIcon}</span>
                              <span className="truncate">{item.insulinName}</span>
                            </div>
                            <span className="text-[9px] font-extrabold opacity-85 shrink-0 ml-1">
                              {item.injectionTime}
                            </span>
                          </div>
                        );
                      })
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

export default InsulinScheduleCalendarView;
