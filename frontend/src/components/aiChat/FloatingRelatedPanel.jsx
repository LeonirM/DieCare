import React from 'react';
import { Activity, Pill, Syringe, Utensils, Dumbbell, ShieldAlert, HeartPulse, RefreshCw } from 'lucide-react';

const FloatingRelatedPanel = ({ context, isLoading, onRefresh }) => {
  if (isLoading) {
    return (
      <div className="p-4 text-center space-y-2 text-xs text-slate-500 animate-pulse bg-slate-50 border-l border-slate-200 w-64 shrink-0">
        <RefreshCw className="w-4 h-4 animate-spin mx-auto text-blue-600" />
        <span>Loading health snapshot...</span>
      </div>
    );
  }

  if (!context) return null;

  const getRiskBadge = (latestSugar = 110, hba1c = 6.5) => {
    if (latestSugar > 200 || hba1c > 8.5) {
      return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-700">Critical</span>;
    }
    if (latestSugar > 140 || hba1c > 7.5) {
      return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-700">Moderate</span>;
    }
    return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-700">Low</span>;
  };

  return (
    <div className="w-64 bg-slate-50/90 border-l border-slate-200/90 p-3.5 space-y-3.5 overflow-y-auto shrink-0 text-xs custom-scrollbar">
      <div className="flex items-center justify-between border-b border-slate-200 pb-2">
        <span className="font-extrabold text-slate-900 flex items-center gap-1.5 text-xs">
          <HeartPulse className="w-4 h-4 text-blue-600" /> Patient Snapshot
        </span>
        <button onClick={onRefresh} title="Refresh Context" className="p-1 text-slate-400 hover:text-blue-600 rounded">
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Health Score & Risk Level */}
      <div className="grid grid-cols-2 gap-2">
        <div className="p-2 bg-white rounded-xl border border-slate-200/80">
          <span className="text-[10px] font-bold text-slate-400 block uppercase">Health Score</span>
          <span className="text-base font-black text-slate-900">{context.dashboard?.healthScore || 82}</span>
          <span className="text-[9px] text-slate-400 block">/ 100</span>
        </div>
        <div className="p-2 bg-white rounded-xl border border-slate-200/80">
          <span className="text-[10px] font-bold text-slate-400 block uppercase">Risk Level</span>
          <div className="mt-1">
            {getRiskBadge(context.bloodSugar?.latestReading?.value, context.bloodSugar?.estimatedHbA1c)}
          </div>
        </div>
      </div>

      {/* Latest Blood Sugar */}
      <div className="p-2.5 bg-white rounded-xl border border-slate-200/80 space-y-1">
        <div className="flex items-center justify-between text-[11px] font-bold text-slate-700">
          <span className="flex items-center gap-1"><Activity className="w-3.5 h-3.5 text-rose-500" /> Latest Glucose</span>
          <span className="text-slate-900 font-extrabold">{context.bloodSugar?.latestReading?.value || 105} mg/dL</span>
        </div>
        <div className="text-[10px] text-slate-500 flex justify-between">
          <span>Type: {context.bloodSugar?.latestReading?.type || 'Fasting'}</span>
          <span className="font-semibold text-emerald-600">{context.bloodSugar?.latestReading?.status || 'Normal'}</span>
        </div>
        <div className="text-[10px] text-slate-400 pt-0.5 border-t border-slate-100">
          Est. HbA1c: <strong className="text-slate-700">{context.bloodSugar?.estimatedHbA1c}%</strong>
        </div>
      </div>

      {/* Today Medications */}
      <div className="p-2.5 bg-white rounded-xl border border-slate-200/80 space-y-1">
        <div className="flex items-center justify-between text-[11px] font-bold text-slate-700">
          <span className="flex items-center gap-1"><Pill className="w-3.5 h-3.5 text-blue-500" /> Prescribed Meds</span>
          <span className="text-blue-700 text-[10px] font-extrabold">{context.medication?.medicationAdherencePercent}% Adherence</span>
        </div>
        <div className="space-y-0.5 max-h-20 overflow-y-auto pr-0.5">
          {context.medication?.currentMedicines?.length > 0 ? (
            context.medication.currentMedicines.map((m, idx) => (
              <div key={idx} className="text-[10px] text-slate-600 flex justify-between truncate">
                <span className="truncate">• {m.name}</span>
                <span className="font-mono text-slate-400 shrink-0">{m.dosage}</span>
              </div>
            ))
          ) : (
            <span className="text-[10px] text-slate-400 italic">No active meds</span>
          )}
        </div>
      </div>

      {/* Insulin Status */}
      {context.insulin?.usesInsulin && (
        <div className="p-2.5 bg-white rounded-xl border border-slate-200/80 space-y-1">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-700">
            <span className="flex items-center gap-1"><Syringe className="w-3.5 h-3.5 text-purple-500" /> Insulin Schedule</span>
            <span className="text-purple-600 text-[10px] font-bold">Active</span>
          </div>
          {context.insulin?.currentInsulinSchedules?.map((ins, idx) => (
            <div key={idx} className="text-[10px] text-slate-600 flex justify-between">
              <span>{ins.brand} ({ins.type})</span>
              <span className="font-bold text-slate-800">{ins.dosageUnits} Units</span>
            </div>
          ))}
        </div>
      )}

      {/* Diet & Exercise Progress */}
      <div className="p-2.5 bg-white rounded-xl border border-slate-200/80 space-y-1.5">
        <div className="flex items-center justify-between text-[11px] font-bold text-slate-700">
          <span className="flex items-center gap-1"><Utensils className="w-3.5 h-3.5 text-amber-500" /> Diet</span>
          <span className="capitalize text-[10px] text-slate-500">{context.diet?.foodPreferences?.preference}</span>
        </div>
        <div className="flex items-center justify-between text-[11px] font-bold text-slate-700 pt-1 border-t border-slate-100">
          <span className="flex items-center gap-1"><Dumbbell className="w-3.5 h-3.5 text-emerald-500" /> Exercise</span>
          <span className="text-[10px] text-slate-800 font-bold">{context.exercise?.completedWorkoutsPastWeek} / {context.exercise?.exerciseGoalDays} days</span>
        </div>
      </div>
    </div>
  );
};

export default FloatingRelatedPanel;
