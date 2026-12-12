import React from 'react';
import { Droplets, Plus } from 'lucide-react';
import { useLogWater } from '../../hooks/useDashboardData';

const WaterTrackerWidget = ({ totalWaterMl = 0, waterGoalMl = 2500 }) => {
  const logWaterMutation = useLogWater();
  const percentage = Math.min(Math.round((totalWaterMl / waterGoalMl) * 100), 100);

  const handleQuickAdd = (amount) => {
    logWaterMutation.mutate({ amount });
  };

  return (
    <div className="bg-gradient-to-br from-sky-900 to-blue-950 rounded-3xl p-6 text-white shadow-md relative overflow-hidden flex flex-col justify-between">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-white/10 backdrop-blur-md">
            <Droplets className="w-5 h-5 text-sky-300" />
          </div>
          <div>
            <h3 className="text-sm font-bold tracking-tight">Daily Water Tracker</h3>
            <p className="text-[11px] text-sky-200/80">Target: {(waterGoalMl / 1000).toFixed(1)} Liters</p>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full bg-white/10 text-sky-200 text-xs font-bold">
          {percentage}% Done
        </span>
      </div>

      <div className="my-6">
        <div className="flex items-baseline justify-between mb-2">
          <span className="text-3xl font-extrabold text-white tracking-tight">
            {(totalWaterMl / 1000).toFixed(2)} <span className="text-sm font-normal text-sky-200">L</span>
          </span>
          <span className="text-xs text-sky-200">{(waterGoalMl - totalWaterMl) > 0 ? `${((waterGoalMl - totalWaterMl) / 1000).toFixed(2)}L remaining` : 'Goal Met!'}</span>
        </div>

        {/* Progress Bar Fill */}
        <div className="w-full h-3 bg-white/10 rounded-full overflow-hidden p-0.5">
          <div
            style={{ width: `${percentage}%` }}
            className="h-full bg-gradient-to-r from-sky-400 to-blue-400 rounded-full transition-all duration-500"
          ></div>
        </div>
      </div>

      {/* Quick Add Presets */}
      <div>
        <p className="text-[10px] uppercase font-bold text-sky-300 tracking-wider mb-2">Quick Add Hydration</p>
        <div className="grid grid-cols-3 gap-2">
          {[250, 500, 1000].map((amt) => (
            <button
              key={amt}
              onClick={() => handleQuickAdd(amt)}
              disabled={logWaterMutation.isPending}
              className="py-2 px-2.5 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 text-xs font-bold transition-all border border-white/10 flex items-center justify-center gap-1 disabled:opacity-50"
            >
              <Plus className="w-3 h-3 text-sky-300" />
              {amt}ml
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WaterTrackerWidget;
