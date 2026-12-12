import React from 'react';
import { Footprints, Heart, Flame, MapPin, Zap, Moon, TrendingUp, TrendingDown } from 'lucide-react';

const FitnessSummaryCards = ({ summary }) => {
  const cards = [
    {
      title: 'Steps',
      icon: Footprints,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      data: summary?.steps,
      formatValue: (v) => (v !== null && v !== undefined ? v.toLocaleString() : null),
    },
    {
      title: 'Heart Rate',
      icon: Heart,
      color: 'text-rose-600',
      bgColor: 'bg-rose-50',
      data: summary?.heartRate,
      formatValue: (v) => (v !== null && v !== undefined ? `${v}` : null),
    },
    {
      title: 'Calories Burned',
      icon: Flame,
      color: 'text-amber-600',
      bgColor: 'bg-amber-50',
      data: summary?.calories,
      formatValue: (v) => (v !== null && v !== undefined ? `${v.toLocaleString()}` : null),
    },
    {
      title: 'Distance',
      icon: MapPin,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50',
      data: summary?.distance,
      formatValue: (v) => (v !== null && v !== undefined ? `${v}` : null),
    },
    {
      title: 'Active Minutes',
      icon: Zap,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50',
      data: summary?.activeMinutes,
      formatValue: (v) => (v !== null && v !== undefined ? `${v}` : null),
    },
    {
      title: 'Sleep',
      icon: Moon,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      data: summary?.sleep,
      formatValue: (v) => (v !== null && v !== undefined ? `${v}` : null),
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {cards.map((card) => {
        const Icon = card.icon;
        const metricData = card.data;
        const isAvailable = metricData && metricData.isAvailable && metricData.value !== null;
        const formattedVal = isAvailable ? card.formatValue(metricData.value) : null;

        return (
          <div
            key={card.title}
            className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition-all space-y-3 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                {card.title}
              </span>
              <div className={`w-9 h-9 rounded-2xl ${card.bgColor} ${card.color} flex items-center justify-center font-bold`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>

            <div>
              {isAvailable ? (
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-black text-slate-900 tracking-tight">{formattedVal}</span>
                  <span className="text-xs font-bold text-slate-400">{metricData.unit}</span>
                  {metricData.target && (
                    <span className="text-xs font-semibold text-slate-400 ml-auto">
                      / {metricData.target} {metricData.unit}
                    </span>
                  )}
                </div>
              ) : (
                <div className="py-1">
                  <span className="text-sm font-bold text-slate-400 italic">Data not available</span>
                </div>
              )}
            </div>

            {/* Target Progress Bar & Change percentage */}
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] font-semibold text-slate-500">
              {isAvailable && metricData.target ? (
                <div className="w-full space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span>Target Progress</span>
                    <span className="font-extrabold text-slate-800">{metricData.progressPct}%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        card.title === 'Steps'
                          ? 'bg-blue-600'
                          : card.title === 'Calories Burned'
                          ? 'bg-amber-500'
                          : card.title === 'Distance'
                          ? 'bg-emerald-500'
                          : card.title === 'Active Minutes'
                          ? 'bg-indigo-600'
                          : 'bg-purple-600'
                      }`}
                      style={{ width: `${Math.min(100, metricData.progressPct)}%` }}
                    />
                  </div>
                </div>
              ) : isAvailable && metricData.changePct !== undefined && metricData.changePct !== null ? (
                <div className="flex items-center gap-1">
                  {metricData.changePct >= 0 ? (
                    <span className="text-emerald-600 font-bold flex items-center gap-0.5">
                      <TrendingUp className="w-3.5 h-3.5" /> ↑ {metricData.changePct}% from yesterday
                    </span>
                  ) : (
                    <span className="text-rose-600 font-bold flex items-center gap-0.5">
                      <TrendingDown className="w-3.5 h-3.5" /> ↓ {Math.abs(metricData.changePct)}% from yesterday
                    </span>
                  )}
                </div>
              ) : (
                <span className="text-slate-400 text-[11px]">Syncing with wearable device</span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default FitnessSummaryCards;
