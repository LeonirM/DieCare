import React from 'react';
import { HeartPulse, Sparkles } from 'lucide-react';

const HealthScoreCard = ({ healthScore }) => {
  const score = healthScore?.score ?? 0;
  const label = healthScore?.label || 'No data available';
  const color = healthScore?.color || 'text-slate-400';
  const strokeColor = healthScore?.strokeColor || '#94A3B8';
  const hasData = healthScore?.hasData ?? false;

  // SVG Circular progress math
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-6 relative overflow-hidden">
      <div className="space-y-2 text-center sm:text-left max-w-sm">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Real-Time Clinical Health Index</span>
        </div>
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Daily Metabolic Score
        </h2>
        <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
          {hasData
            ? 'Calculated dynamically from your glucose readings, water intake, medication adherence, and physical activity.'
            : 'No data logged today. Use Quick Actions below to log your readings and calculate your score.'}
        </p>
      </div>

      {/* Circular Progress Gauge */}
      <div className="relative flex flex-col items-center justify-center">
        <div className="relative w-36 h-36 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            {/* Background track */}
            <circle
              cx="50"
              cy="50"
              r={radius}
              className="stroke-slate-100"
              strokeWidth="10"
              fill="transparent"
            />
            {/* Progress ring */}
            <circle
              cx="50"
              cy="50"
              r={radius}
              stroke={strokeColor}
              strokeWidth="10"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
              className="transition-all duration-1000 ease-out"
            />
          </svg>
          <div className="absolute flex flex-col items-center justify-center text-center">
            <span className={`text-3xl font-black tracking-tight ${color}`}>
              {hasData ? score : '--'}
            </span>
            <span className="text-[10px] uppercase font-bold text-slate-400">/ 100</span>
          </div>
        </div>

        <span className={`mt-2 px-3 py-1 rounded-full text-xs font-extrabold capitalize bg-slate-50 border border-slate-200/60 ${color}`}>
          {label}
        </span>
      </div>
    </div>
  );
};

export default HealthScoreCard;
