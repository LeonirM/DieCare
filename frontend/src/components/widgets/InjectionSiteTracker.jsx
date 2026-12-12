import React from 'react';
import { Syringe, RefreshCw, ShieldCheck, MapPin, Sparkles } from 'lucide-react';

const InjectionSiteTracker = ({ lastSite = 'Abdomen', recommendedSite = 'Left Thigh', onSelectSite }) => {
  const sites = [
    { id: 'Abdomen', label: 'Abdomen (Navel region)', icon: '🩺', desc: 'Fastest absorption rate' },
    { id: 'Left Arm', label: 'Left Upper Arm', icon: '💪', desc: 'Moderate absorption rate' },
    { id: 'Right Arm', label: 'Right Upper Arm', icon: '💪', desc: 'Moderate absorption rate' },
    { id: 'Left Thigh', label: 'Left Outer Thigh', icon: '🦵', desc: 'Slowest absorption rate' },
    { id: 'Right Thigh', label: 'Right Outer Thigh', icon: '🦵', desc: 'Slowest absorption rate' },
    { id: 'Left Hip', label: 'Left Upper Buttock/Hip', icon: '🍑', desc: 'Slow absorption rate' },
    { id: 'Right Hip', label: 'Right Upper Buttock/Hip', icon: '🍑', desc: 'Slow absorption rate' },
  ];

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-cyan-50 text-cyan-600">
            <Syringe className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Injection Site Rotation Tracker</h3>
            <p className="text-xs text-slate-500">Prevent lipodystrophy by rotating daily injection sites</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Recommended: {recommendedSite}
          </span>
        </div>
      </div>

      {/* Interactive Anatomical Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {sites.map((site) => {
          const isLast = site.id === lastSite;
          const isRecommended = site.id === recommendedSite;

          return (
            <button
              key={site.id}
              onClick={() => onSelectSite && onSelectSite(site.id)}
              className={`p-4 rounded-2xl border text-left transition-all relative overflow-hidden ${
                isRecommended
                  ? 'bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-300 shadow-sm ring-2 ring-emerald-400/30'
                  : isLast
                  ? 'bg-slate-50 border-slate-300 text-slate-700'
                  : 'bg-white border-slate-100 hover:border-slate-200 hover:bg-slate-50/50'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-2xl">{site.icon}</span>
                {isRecommended && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-extrabold uppercase tracking-wider">
                    Next Rotate
                  </span>
                )}
                {isLast && (
                  <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 text-[10px] font-bold">
                    Last Used
                  </span>
                )}
              </div>

              <h4 className="text-xs font-bold text-slate-900">{site.label}</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">{site.desc}</p>
            </button>
          );
        })}
      </div>

      {/* Clinical Guidance Footer */}
      <div className="p-4 rounded-2xl bg-cyan-50/50 border border-cyan-100 text-xs text-cyan-900 leading-relaxed font-medium flex items-start gap-2.5">
        <ShieldCheck className="w-5 h-5 text-cyan-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold">Rotation Guideline:</span> Inject at least 1 inch (2.5cm) away from your previous injection spot to avoid tissue hardening (lipohypertrophy) and preserve consistent insulin absorption.
        </div>
      </div>
    </div>
  );
};

export default InjectionSiteTracker;
