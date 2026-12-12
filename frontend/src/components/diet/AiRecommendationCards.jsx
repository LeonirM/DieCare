import React from 'react';
import { Sparkles, AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';

const AiRecommendationCards = ({ recommendations = [], warnings = [], motivationalMessage = '' }) => {
  return (
    <div className="space-y-6">
      {/* Motivational Banner */}
      {motivationalMessage && (
        <div className="p-5 rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white shadow-md flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-white/10 backdrop-blur-md">
              <Sparkles className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-200">Daily AI Motivation</span>
              <p className="text-sm sm:text-base font-bold mt-0.5">{motivationalMessage}</p>
            </div>
          </div>
        </div>
      )}

      {/* Warnings Banners */}
      {warnings && warnings.length > 0 && (
        <div className="space-y-2">
          {warnings.map((warn, i) => (
            <div key={i} className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex items-center gap-3 text-xs font-semibold">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
              <span>{warn}</span>
            </div>
          ))}
        </div>
      )}

      {/* Recommendations Cards */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
          <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Personalized Clinical Recommendations</h3>
            <p className="text-xs text-slate-500">Targeted lifestyle, exercise, and hydration interventions</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {recommendations.map((rec, index) => (
            <div key={index} className="p-4 rounded-2xl bg-slate-50/80 border border-slate-100 flex items-start gap-3">
              <div className="p-2 rounded-xl bg-blue-100 text-blue-700 shrink-0 mt-0.5">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-900">{rec.title}</span>
                  <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[10px] font-bold">
                    {rec.category}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{rec.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AiRecommendationCards;
