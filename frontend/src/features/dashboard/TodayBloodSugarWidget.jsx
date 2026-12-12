import React, { useMemo } from 'react';
import { useBloodSugarReadings } from '../../hooks/useBloodSugarData';
import { useNavigate } from 'react-router-dom';
import { Activity, Plus, ArrowRight, CheckCircle2, AlertTriangle, AlertCircle, Clock } from 'lucide-react';

const TodayBloodSugarWidget = ({ onOpenGlucoseModal }) => {
  const navigate = useNavigate();
  const { data, isLoading } = useBloodSugarReadings();
  const todayStr = new Date().toISOString().split('T')[0];

  const logs = data?.data?.logs || [];

  // Filter today's blood sugar logs
  const todayLogs = useMemo(() => {
    return logs.filter((l) => {
      const lDate = l.date || (l.recordedAt ? l.recordedAt.split('T')[0] : null);
      return lDate === todayStr;
    });
  }, [logs, todayStr]);

  const getStatusBadge = (val, status) => {
    if (status === 'Normal' || (val >= 70 && val <= 140)) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold">
          <CheckCircle2 className="w-3 h-3" /> Normal
        </span>
      );
    }
    if (status === 'Low' || val < 70) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-extrabold">
          <AlertTriangle className="w-3 h-3" /> Low
        </span>
      );
    }
    if (status === 'High' || val > 180) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-extrabold">
          <AlertCircle className="w-3 h-3" /> High
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-extrabold">
        <AlertTriangle className="w-3 h-3" /> Slightly High
      </span>
    );
  };

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-4 flex flex-col justify-between h-full">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 rounded-xl bg-rose-500 text-white shadow-sm">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-900">Today's Blood Sugar</h3>
            <p className="text-xs text-slate-500 font-medium">Glucose logs recorded today</p>
          </div>
        </div>

        <button
          onClick={() => navigate('/dashboard/blood-sugar')}
          className="text-xs font-extrabold text-rose-600 hover:text-rose-700 flex items-center gap-1 hover:underline"
        >
          <span>View All</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="space-y-2.5 flex-1 min-h-[140px] overflow-y-auto custom-scrollbar">
        {isLoading ? (
          <div className="py-8 text-center text-xs text-slate-400 animate-pulse">Loading today's readings...</div>
        ) : todayLogs.length === 0 ? (
          <div className="py-8 text-center space-y-2">
            <p className="text-xs text-slate-400 font-medium">No blood sugar readings recorded today.</p>
            <button
              onClick={() => navigate('/dashboard/blood-sugar')}
              className="px-3.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition-all"
            >
              + Log First Reading
            </button>
          </div>
        ) : (
          todayLogs.map((log, idx) => (
            <div
              key={log._id || idx}
              className="p-3.5 rounded-2xl border border-slate-100 bg-slate-50/60 hover:bg-white hover:border-rose-200 transition-all flex items-center justify-between"
            >
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  {log.readingType || 'Random'}
                </span>
                <div className="flex items-baseline gap-1.5 mt-0.5">
                  <span className="text-xl font-black text-slate-900 tracking-tight">{log.readingValue}</span>
                  <span className="text-xs font-bold text-slate-500">mg/dL</span>
                </div>
              </div>

              <div className="text-right space-y-1">
                {getStatusBadge(log.readingValue, log.readingStatus)}
                <p className="text-[10px] text-slate-400 font-semibold flex items-center justify-end gap-1">
                  <Clock className="w-3 h-3" /> {log.time || 'Today'}
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="pt-2">
        <button
          onClick={() => navigate('/dashboard/blood-sugar')}
          className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md shadow-rose-500/20 flex items-center justify-center gap-1.5 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Log Blood Sugar Reading</span>
        </button>
      </div>
    </div>
  );
};

export default TodayBloodSugarWidget;
