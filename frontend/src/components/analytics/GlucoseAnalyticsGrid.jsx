import React from 'react';
import { Activity, TrendingUp, Percent, ArrowUpRight, ArrowDownRight, Layers } from 'lucide-react';

const GlucoseAnalyticsGrid = ({ glucose = {} }) => {
  const {
    avgSugar = 0,
    medianSugar = 0,
    stdDevSugar = 0,
    highestSugar = 0,
    lowestSugar = 0,
    timeInRangePct = 0,
    timeAboveRangePct = 0,
    timeBelowRangePct = 0,
    totalLogs = 0,
    estimatedHbA1c = 6.5,
  } = glucose;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Average & Median */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Average & Median</p>
          <h3 className="text-2xl font-black text-slate-900 mt-1">{avgSugar} mg/dL</h3>
          <p className="text-[11px] text-slate-500 mt-1">Median: {medianSugar} mg/dL • StdDev: {stdDevSugar}</p>
        </div>
        <div className="p-3 rounded-2xl bg-blue-50 text-blue-600">
          <Activity className="w-6 h-6" />
        </div>
      </div>

      {/* Time In Range */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Time In Range (70-140)</p>
          <h3 className="text-2xl font-black text-emerald-600 mt-1">{timeInRangePct}%</h3>
          <p className="text-[11px] text-slate-500 mt-1">Above: {timeAboveRangePct}% • Below: {timeBelowRangePct}%</p>
        </div>
        <div className="p-3 rounded-2xl bg-emerald-50 text-emerald-600">
          <Percent className="w-6 h-6" />
        </div>
      </div>

      {/* Estimated HbA1c */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Estimated HbA1c</p>
          <h3 className="text-2xl font-black text-indigo-600 mt-1">{estimatedHbA1c}%</h3>
          <p className="text-[11px] text-slate-500 mt-1">Calculated from {totalLogs} readings</p>
        </div>
        <div className="p-3 rounded-2xl bg-indigo-50 text-indigo-600">
          <TrendingUp className="w-6 h-6" />
        </div>
      </div>

      {/* Peak Spikes */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Peak & Lowest</p>
          <div className="flex items-center gap-3 mt-1">
            <span className="text-sm font-bold text-rose-600 flex items-center gap-0.5">
              <ArrowUpRight className="w-3.5 h-3.5" /> {highestSugar}
            </span>
            <span className="text-sm font-bold text-emerald-600 flex items-center gap-0.5">
              <ArrowDownRight className="w-3.5 h-3.5" /> {lowestSugar}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Extreme glucose range</p>
        </div>
        <div className="p-3 rounded-2xl bg-amber-50 text-amber-600">
          <Layers className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
};

export default GlucoseAnalyticsGrid;
