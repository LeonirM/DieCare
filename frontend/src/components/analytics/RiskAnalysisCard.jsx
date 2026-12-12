import React from 'react';
import { ShieldAlert, AlertTriangle, ShieldCheck, CheckCircle2 } from 'lucide-react';

const RiskAnalysisCard = ({ riskAnalysis = {} }) => {
  const { level = 'Low', reasons = [] } = riskAnalysis;

  const levelConfigs = {
    Low: {
      color: 'from-emerald-800 to-teal-900 border-emerald-700 text-white',
      badge: 'bg-emerald-500 text-white',
      icon: <ShieldCheck className="w-6 h-6 text-emerald-300" />,
      title: 'Low Glycemic Risk Profile',
    },
    Moderate: {
      color: 'from-amber-800 to-orange-900 border-amber-700 text-white',
      badge: 'bg-amber-500 text-white',
      icon: <AlertTriangle className="w-6 h-6 text-amber-300" />,
      title: 'Moderate Risk Profile',
    },
    High: {
      color: 'from-rose-800 to-red-950 border-rose-700 text-white',
      badge: 'bg-rose-600 text-white animate-pulse',
      icon: <ShieldAlert className="w-6 h-6 text-rose-300" />,
      title: 'High Glycemic Risk Alert',
    },
    Critical: {
      color: 'from-red-950 via-rose-950 to-slate-950 border-red-800 text-white',
      badge: 'bg-rose-700 text-white animate-bounce',
      icon: <ShieldAlert className="w-6 h-6 text-rose-400" />,
      title: 'CRITICAL CLINICAL RISK ALERT',
    },
  };

  const config = levelConfigs[level] || levelConfigs.Low;

  return (
    <div className={`p-6 rounded-3xl bg-gradient-to-r ${config.color} border shadow-md space-y-3`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-white/10 backdrop-blur-md">
            {config.icon}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${config.badge}`}>
                {level} Risk Level
              </span>
            </div>
            <h3 className="text-lg font-black mt-1">{config.title}</h3>
          </div>
        </div>
      </div>

      <div className="pt-2 border-t border-white/10 text-xs font-medium space-y-1 text-white/90">
        <span className="font-bold text-white uppercase tracking-wider text-[10px]">Clinical Analysis Factors:</span>
        <ul className="list-disc list-inside space-y-0.5 font-light">
          {reasons.map((r, idx) => (
            <li key={idx}>{r}</li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default RiskAnalysisCard;
