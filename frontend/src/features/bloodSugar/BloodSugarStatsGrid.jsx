import React from 'react';
import { 
  Activity, 
  Flame, 
  TrendingUp, 
  ArrowUpRight, 
  ArrowDownRight, 
  Percent, 
  Calendar, 
  Layers, 
  Award 
} from 'lucide-react';
import { classifyGlucoseReading } from '../../utils/bloodSugarClassifier';

const BloodSugarStatsGrid = ({ statistics = {}, isLoading }) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
          <div key={n} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm animate-pulse space-y-3">
            <div className="w-10 h-10 rounded-xl bg-slate-100" />
            <div className="h-4 bg-slate-100 rounded w-1/2" />
            <div className="h-6 bg-slate-100 rounded w-3/4" />
          </div>
        ))}
      </div>
    );
  }

  const latestVal = statistics?.latestReading?.readingValue;
  const classification = classifyGlucoseReading(latestVal);

  const timeInRange = statistics?.timeInRange ?? 0;
  const radius = 24;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (timeInRange / 100) * circumference;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. Latest Reading Card */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between">
        <div className="flex items-center justify-between mb-3">
          <div className="p-2.5 rounded-2xl bg-blue-50 text-blue-600">
            <Activity className="w-5 h-5" />
          </div>
          {latestVal && (
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${classification.badgeColor}`}>
              {classification.status}
            </span>
          )}
        </div>
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Latest Reading</p>
          <h3 className="text-2xl font-black text-slate-900 mt-1 tracking-tight">
            {latestVal ? `${latestVal} mg/dL` : 'No reading'}
          </h3>
          <p className="text-[11px] text-slate-500 mt-1">
            {statistics?.latestReading ? `${statistics.latestReading.readingType} (${statistics.latestReading.time})` : 'Log reading'}
          </p>
        </div>
      </div>

      {/* 2. Average Blood Sugar */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between">
        <div className="flex items-center justify-between mb-3">
          <div className="p-2.5 rounded-2xl bg-indigo-50 text-indigo-600">
            <TrendingUp className="w-5 h-5" />
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-800">
            Overall Avg
          </span>
        </div>
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Average Glucose</p>
          <h3 className="text-2xl font-black text-slate-900 mt-1 tracking-tight">
            {statistics?.average || 0} <span className="text-xs font-normal text-slate-400">mg/dL</span>
          </h3>
          <p className="text-[11px] text-slate-500 mt-1">Mean blood sugar level</p>
        </div>
      </div>

      {/* 3. Estimated HbA1c */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between">
        <div className="flex items-center justify-between mb-3">
          <div className="p-2.5 rounded-2xl bg-rose-50 text-rose-600">
            <Flame className="w-5 h-5" />
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800">
            Estimated Only
          </span>
        </div>
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Estimated HbA1c</p>
          <h3 className="text-2xl font-black text-slate-900 mt-1 tracking-tight">
            {statistics?.estimatedHbA1c || 6.5}%
          </h3>
          <p className="text-[11px] text-slate-500 mt-1">(Avg Glucose + 46.7) ÷ 28.7</p>
        </div>
      </div>

      {/* 4. Time in Range Progress Ring */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Time In Range</p>
          <h3 className="text-2xl font-black text-slate-900 mt-1 tracking-tight">{timeInRange}%</h3>
          <p className="text-[11px] text-slate-500 mt-1">Target: 70 - 140 mg/dL</p>
        </div>

        {/* Small Circular Gauge */}
        <div className="relative w-16 h-16 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 60 60">
            <circle cx="30" cy="30" r={radius} className="stroke-slate-100" strokeWidth="6" fill="transparent" />
            <circle
              cx="30"
              cy="30"
              r={radius}
              stroke="#10B981"
              strokeWidth="6"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              fill="transparent"
              className="transition-all duration-1000"
            />
          </svg>
          <span className="absolute text-xs font-extrabold text-emerald-600">{timeInRange}%</span>
        </div>
      </div>

      {/* 5. Highest Reading */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Highest Reading</p>
          <h3 className="text-xl font-bold text-slate-900 mt-1 flex items-center gap-1">
            <ArrowUpRight className="w-4 h-4 text-rose-500" />
            {statistics?.highest || 0} mg/dL
          </h3>
        </div>
      </div>

      {/* 6. Lowest Reading */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Lowest Reading</p>
          <h3 className="text-xl font-bold text-slate-900 mt-1 flex items-center gap-1">
            <ArrowDownRight className="w-4 h-4 text-emerald-500" />
            {statistics?.lowest || 0} mg/dL
          </h3>
        </div>
      </div>

      {/* 7. Total Readings Count */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Logged</p>
          <h3 className="text-xl font-bold text-slate-900 mt-1">{statistics?.totalReadings || 0} Readings</h3>
        </div>
      </div>

      {/* 8. Avg Daily Readings */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Daily Adherence</p>
          <h3 className="text-xl font-bold text-slate-900 mt-1">{statistics?.avgDailyReadings || 0} Logs / Day</h3>
        </div>
      </div>
    </div>
  );
};

export default BloodSugarStatsGrid;
