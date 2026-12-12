import React, { useMemo } from 'react';
import { useInsulinSchedules, useInsulinHistory } from '../../hooks/useInsulinData';
import { useNavigate } from 'react-router-dom';
import { Syringe, Plus, ArrowRight, CheckCircle2, Clock, AlertCircle, XCircle } from 'lucide-react';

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

const TodayInsulinWidget = ({ onOpenLogDose }) => {
  const navigate = useNavigate();
  const { data: schedulesData, isLoading: schedulesLoading } = useInsulinSchedules('All');
  const { data: historyData, isLoading: historyLoading } = useInsulinHistory();

  const todayStr = new Date().toISOString().split('T')[0];
  const schedules = schedulesData?.data?.insulinSchedules || [];
  const logs = historyData?.data?.logs || [];

  // Calculate today's insulin schedules with status
  const todayDoses = useMemo(() => {
    const activeSchedules = schedules.filter((s) => s.status !== 'Inactive' && s.status !== 'Archived');

    // Index today's logs
    const todayLogsMap = {};
    logs.forEach((l) => {
      const lDate = l.date || (l.recordedAt ? l.recordedAt.split('T')[0] : null);
      if (lDate === todayStr) {
        if (l.insulinScheduleId) todayLogsMap[l.insulinScheduleId] = l;
        if (l.insulinName && (l.scheduledTime || l.timing)) {
          const timeTag = l.scheduledTime || l.timing;
          todayLogsMap[`${l.insulinName}_${timeTag}`] = l;
        }
      }
    });

    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    const items = activeSchedules.map((sched) => {
      const keyByNameAndTime = `${sched.insulinName}_${sched.injectionTime}`;
      const keyByNameAndTiming = `${sched.insulinName}_${sched.mealTiming}`;
      const log = todayLogsMap[sched._id] || todayLogsMap[keyByNameAndTime] || todayLogsMap[keyByNameAndTiming];

      let computedStatus = 'Pending';
      if (log) {
        computedStatus = log.status; // 'Taken', 'Skipped', 'Missed'
      } else {
        const schedMins = getTimeInMinutes(sched.injectionTime);
        if (currentMinutes > schedMins + 60) {
          computedStatus = 'Missed';
        }
      }

      return {
        ...sched,
        dateString: todayStr,
        computedStatus,
        logEntry: log,
      };
    });

    // Sort ascending by time
    items.sort((a, b) => getTimeInMinutes(a.injectionTime) - getTimeInMinutes(b.injectionTime));
    return items;
  }, [schedules, logs, todayStr]);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Taken':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold">
            <CheckCircle2 className="w-3 h-3" /> Taken
          </span>
        );
      case 'Skipped':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-extrabold">
            <XCircle className="w-3 h-3" /> Skipped
          </span>
        );
      case 'Missed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-extrabold">
            <AlertCircle className="w-3 h-3" /> Missed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-extrabold">
            <Clock className="w-3 h-3 text-amber-500" /> Pending
          </span>
        );
    }
  };

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-4 flex flex-col justify-between h-full">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 rounded-xl bg-cyan-600 text-white shadow-sm">
            <Syringe className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-900">Today's Insulin Schedule</h3>
            <p className="text-xs text-slate-500 font-medium">Daily repeating regimen doses</p>
          </div>
        </div>

        <button
          onClick={() => navigate('/dashboard/insulin')}
          className="text-xs font-extrabold text-cyan-600 hover:text-cyan-700 flex items-center gap-1 hover:underline"
        >
          <span>View All</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="space-y-2.5 flex-1 min-h-[140px] overflow-y-auto custom-scrollbar">
        {schedulesLoading || historyLoading ? (
          <div className="py-8 text-center text-xs text-slate-400 animate-pulse">Loading today's doses...</div>
        ) : todayDoses.length === 0 ? (
          <div className="py-8 text-center space-y-2">
            <p className="text-xs text-slate-400 font-medium">No insulin schedules configured.</p>
            <button
              onClick={() => navigate('/dashboard/insulin')}
              className="px-3.5 py-1.5 rounded-xl bg-cyan-50 hover:bg-cyan-100 text-cyan-700 text-xs font-bold transition-all"
            >
              + Create Schedule
            </button>
          </div>
        ) : (
          todayDoses.map((dose, idx) => (
            <div
              key={dose._id || idx}
              onClick={() => navigate('/dashboard/insulin')}
              className="p-3.5 rounded-2xl border border-slate-100 bg-slate-50/60 hover:bg-white hover:border-cyan-200 transition-all flex items-center justify-between cursor-pointer group"
            >
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-extrabold text-slate-900 group-hover:text-cyan-700 transition-colors">
                    {dose.insulinName}
                  </span>
                  <span className="text-[10px] font-bold text-cyan-700 bg-cyan-50 px-2 py-0.5 rounded-full">
                    {dose.doseUnits} Units
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
                  {dose.mealTiming || 'Before Meal'} • {dose.injectionTime}
                </p>
              </div>

              <div>{getStatusBadge(dose.computedStatus)}</div>
            </div>
          ))
        )}
      </div>

      <div className="pt-2">
        <button
          onClick={() => navigate('/dashboard/insulin')}
          className="w-full py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-xs shadow-md shadow-cyan-500/20 flex items-center justify-center gap-1.5 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Manage Insulin Schedule</span>
        </button>
      </div>
    </div>
  );
};

export default TodayInsulinWidget;
