import React from 'react';
import { X, Sparkles, Trophy, TrendingUp, Activity, Utensils, Dumbbell, Heart, ShieldAlert, CheckCircle2 } from 'lucide-react';

const WeeklySummaryModal = ({ isOpen, onClose, summary, isLoading }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-8 shadow-2xl border border-slate-100 space-y-6 custom-scrollbar animate-scaleUp">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold shadow-md">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-lg tracking-tight">Weekly Health Summary Report</h3>
              <p className="text-xs text-slate-500 font-mono">
                {summary?.weekStartDate} to {summary?.weekEndDate}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        {isLoading ? (
          <div className="py-16 text-center space-y-3">
            <Sparkles className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
            <p className="text-sm font-semibold text-slate-700">Synthesizing 7-day health metrics across all modules...</p>
          </div>
        ) : summary ? (
          <div className="space-y-6">
            {/* Health Score Trend & Risk Level */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-blue-700 uppercase tracking-wider block">Health Score Trend</span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-2xl font-black text-slate-900">{summary.healthScoreTrend?.endScore || 85}</span>
                    <span className="text-xs font-bold text-emerald-600 flex items-center gap-0.5">
                      <TrendingUp className="w-3.5 h-3.5" /> {summary.healthScoreTrend?.change || '+5'} pts
                    </span>
                  </div>
                </div>
                <Trophy className="w-8 h-8 text-amber-500" />
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Overall Risk Status</span>
                  <span className="text-base font-extrabold text-slate-900 mt-1 block">
                    {summary.riskLevel || 'Low'} Risk
                  </span>
                </div>
                <ShieldAlert className={`w-7 h-7 ${summary.riskLevel === 'High' ? 'text-rose-500' : 'text-emerald-500'}`} />
              </div>
            </div>

            {/* Achievements & Areas of Improvement */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-100 space-y-2">
                <h4 className="text-xs font-bold text-emerald-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Trophy className="w-4 h-4 text-emerald-600" /> Key Achievements
                </h4>
                <ul className="space-y-1.5">
                  {summary.achievements?.map((ach, idx) => (
                    <li key={idx} className="text-xs text-emerald-950 flex items-start gap-2 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{ach}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-100 space-y-2">
                <h4 className="text-xs font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-amber-600" /> Focus Areas
                </h4>
                <ul className="space-y-1.5">
                  {summary.areasOfImprovement?.map((area, idx) => (
                    <li key={idx} className="text-xs text-amber-950 flex items-start gap-2 font-medium">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                      <span>{area}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Module Summaries */}
            <div className="space-y-3">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                  <Activity className="w-4 h-4 text-rose-500" /> Blood Sugar & Metabolic Stability
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{summary.bloodSugarSummary}</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                  <Utensils className="w-4 h-4 text-amber-500" /> Diet & Calorie Balance
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{summary.dietSummary}</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                  <Dumbbell className="w-4 h-4 text-blue-500" /> Physical Exercise & Workouts
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{summary.exerciseSummary}</p>
              </div>
            </div>

            {/* Recommendations */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Next Week Recommendations</h4>
              <div className="space-y-1.5">
                {summary.recommendations?.map((rec, idx) => (
                  <div key={idx} className="p-2.5 rounded-xl bg-blue-50/50 border border-blue-100 text-xs text-blue-950 font-semibold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                    <span>{rec}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Motivational Message */}
            {summary.motivationalMessage && (
              <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-100 flex items-start gap-3">
                <Heart className="w-5 h-5 text-rose-500 fill-rose-500 shrink-0 mt-0.5" />
                <p className="text-xs text-indigo-950 font-medium italic leading-relaxed">
                  "{summary.motivationalMessage}"
                </p>
              </div>
            )}
          </div>
        ) : null}

        <div className="pt-2 flex justify-end border-t border-slate-100">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

export default WeeklySummaryModal;
