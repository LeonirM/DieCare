import React, { useMemo } from 'react';
import { Syringe, Clock, CheckCircle2, AlertCircle, Plus } from 'lucide-react';

const InsulinTodaySummaryWidget = ({ schedules = [], logs = [], onSelectDoseForLog, onCreateSchedule }) => {
  const todayStr = new Date().toISOString().split('T')[0];

  // Calculate Today's Metrics
  const todayMetrics = useMemo(() => {
    const activeSchedules = schedules.filter((s) => s.status !== 'Inactive' && s.status !== 'Archived');
    
    // Map today's logs
    const todayLogsMap = {};
    logs.forEach((l) => {
      const lDate = l.date || (l.recordedAt ? l.recordedAt.split('T')[0] : null);
      if (lDate === todayStr) {
        if (l.insulinScheduleId) {
          todayLogsMap[l.insulinScheduleId] = l;
        }
        if (l.insulinName && (l.scheduledTime || l.timing)) {
          const timeTag = l.scheduledTime || l.timing;
          todayLogsMap[`${l.insulinName}_${timeTag}`] = l;
        }
      }
    });

    let takenCount = 0;
    let missedCount = 0;
    let pendingDoses = [];

    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    activeSchedules.forEach((sched) => {
      const keyByNameAndTime = `${sched.insulinName}_${sched.injectionTime}`;
      const keyByNameAndTiming = `${sched.insulinName}_${sched.mealTiming}`;
      const log = todayLogsMap[sched._id] || todayLogsMap[keyByNameAndTime] || todayLogsMap[keyByNameAndTiming];
      if (log) {
        if (log.status === 'Taken') takenCount++;
        else if (log.status === 'Missed') missedCount++;
      } else {
        // Evaluate if missed or pending based on time
        let scheduledMinutes = 1440;
        const timeMatch = sched.injectionTime?.match(/(\d+):(\d+)\s*(AM|PM)?/i);
        if (timeMatch) {
          let hrs = parseInt(timeMatch[1], 10);
          const mins = parseInt(timeMatch[2], 10);
          const ampm = timeMatch[3]?.toUpperCase();
          if (ampm === 'PM' && hrs < 12) hrs += 12;
          if (ampm === 'AM' && hrs === 12) hrs = 0;
          scheduledMinutes = hrs * 60 + mins;
        }

        if (currentMinutes > scheduledMinutes + 60) {
          missedCount++;
        } else {
          pendingDoses.push({
            ...sched,
            scheduledMinutes,
          });
        }
      }
    });

    // Sort pending doses by upcoming scheduled time
    pendingDoses.sort((a, b) => a.scheduledMinutes - b.scheduledMinutes);
    const nextDose = pendingDoses.length > 0 ? pendingDoses[0] : null;

    return {
      totalDoses: activeSchedules.length,
      takenToday: takenCount,
      missedToday: missedCount,
      upcomingInsulin: nextDose ? `${nextDose.insulinName} (${nextDose.doseUnits}U)` : 'All doses completed',
      nextScheduledTime: nextDose ? nextDose.injectionTime : 'None remaining today',
      nextDoseItem: nextDose,
    };
  }, [schedules, logs, todayStr]);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {/* 1. Upcoming Insulin */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Upcoming Insulin</span>
          <div className="p-2 rounded-xl bg-cyan-50 text-cyan-600">
            <Syringe className="w-4 h-4" />
          </div>
        </div>
        <div>
          <h3 className="text-lg font-extrabold text-slate-900 tracking-tight line-clamp-1">
            {todayMetrics.upcomingInsulin}
          </h3>
          <p className="text-[11px] text-slate-500 font-medium mt-0.5">Next scheduled daily dose</p>
        </div>
      </div>

      {/* 2. Next Scheduled Time */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Next Scheduled Time</span>
          <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
            <Clock className="w-4 h-4" />
          </div>
        </div>
        <div>
          <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">
            {todayMetrics.nextScheduledTime}
          </h3>
          <p className="text-[11px] text-slate-500 font-medium mt-0.5">Dose timing parameter</p>
        </div>
      </div>

      {/* 3. Total Doses Today */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Total Doses Today</span>
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
            Daily
          </span>
        </div>
        <div>
          <h3 className="text-2xl font-black text-slate-900 tracking-tight">
            {todayMetrics.totalDoses} <span className="text-xs font-semibold text-slate-500">doses</span>
          </h3>
          <p className="text-[11px] text-slate-500 font-medium mt-0.5">Configured active schedule</p>
        </div>
      </div>

      {/* 4. Taken Today */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Taken Today</span>
          <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        </div>
        <div>
          <h3 className="text-2xl font-black text-emerald-700 tracking-tight">
            {todayMetrics.takenToday} <span className="text-xs font-semibold text-slate-500">logged</span>
          </h3>
          <p className="text-[11px] text-emerald-600 font-medium mt-0.5">🟢 Completed doses</p>
        </div>
      </div>

      {/* 5. Missed Today */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Missed Today</span>
          <div className="p-2 rounded-xl bg-rose-50 text-rose-600">
            <AlertCircle className="w-4 h-4" />
          </div>
        </div>
        <div>
          <h3 className="text-2xl font-black text-rose-600 tracking-tight">
            {todayMetrics.missedToday} <span className="text-xs font-semibold text-slate-500">doses</span>
          </h3>
          <p className="text-[11px] text-rose-500 font-medium mt-0.5">🔴 Unlogged / Past time</p>
        </div>
      </div>
    </div>
  );
};

export default InsulinTodaySummaryWidget;
