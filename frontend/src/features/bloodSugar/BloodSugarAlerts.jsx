import React from 'react';
import { AlertTriangle, ShieldAlert, HeartPulse } from 'lucide-react';

const BloodSugarAlerts = ({ criticalAlerts = [] }) => {
  if (!criticalAlerts || criticalAlerts.length === 0) return null;

  return (
    <div className="space-y-3">
      {criticalAlerts.map((alert) => {
        const isLow = alert.readingValue < 54;
        return (
          <div
            key={alert._id}
            className={`p-5 rounded-3xl border shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-fadeIn ${
              isLow
                ? 'bg-gradient-to-r from-rose-900 to-rose-950 text-white border-rose-800'
                : 'bg-gradient-to-r from-red-900 via-rose-900 to-slate-900 text-white border-red-800'
            }`}
          >
            <div className="flex items-start sm:items-center gap-3.5">
              <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-md text-white border border-white/20">
                {isLow ? <ShieldAlert className="w-6 h-6 text-amber-300 animate-bounce" /> : <AlertTriangle className="w-6 h-6 text-rose-300 animate-pulse" />}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-bold uppercase tracking-wider">
                    {alert.readingStatus} ({alert.readingValue} mg/dL)
                  </span>
                  <span className="text-xs text-rose-200">{alert.date} {alert.time}</span>
                </div>
                <h4 className="text-sm font-extrabold mt-1">
                  {isLow ? 'Critical Hypoglycemia Alert (<54 mg/dL)' : 'Critical Hyperglycemia Alert (>250 mg/dL)'}
                </h4>
                <p className="text-xs text-rose-100/90 leading-relaxed font-light mt-0.5">
                  {isLow
                    ? 'Consume 15 grams of fast-acting glucose immediately. Recheck in 15 minutes.'
                    : 'Drink plenty of water, avoid carbohydrates, and contact your doctor if ketones are present.'}
                </p>
              </div>
            </div>

            <button className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold transition-all whitespace-nowrap">
              Review Action Plan
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default BloodSugarAlerts;
