import React from 'react';
import { X, Sparkles, Target, Bell, Lightbulb, CheckCircle2 } from 'lucide-react';

const DailyInsightModal = ({ isOpen, onClose, insight, isLoading }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-100 space-y-6 animate-scaleUp">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center font-bold shadow-md">
              <Lightbulb className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-lg tracking-tight">Today's Health Insight</h3>
              <p className="text-xs text-slate-500 font-mono">Date: {insight?.date || new Date().toISOString().split('T')[0]}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        {isLoading ? (
          <div className="py-12 text-center space-y-3">
            <Sparkles className="w-8 h-8 text-amber-500 animate-spin mx-auto" />
            <p className="text-sm font-semibold text-slate-700">Evaluating today's health logs...</p>
          </div>
        ) : insight ? (
          <div className="space-y-4">
            {/* Daily Insight Box */}
            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-amber-950 space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-800 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Today's Core Insight
              </span>
              <p className="text-xs sm:text-sm font-medium leading-relaxed">{insight.insightText}</p>
            </div>

            {/* Goal Card */}
            <div className="p-3.5 rounded-2xl bg-blue-50/60 border border-blue-100 flex items-start gap-3">
              <Target className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <span className="text-xs font-bold text-blue-900 block uppercase tracking-wider">Today's Target Goal</span>
                <p className="text-xs text-blue-950 font-semibold">{insight.goal}</p>
              </div>
            </div>

            {/* Reminder Card */}
            <div className="p-3.5 rounded-2xl bg-purple-50/60 border border-purple-100 flex items-start gap-3">
              <Bell className="w-5 h-5 text-purple-600 shrink-0 mt-0.5" />
              <div>
                <span className="text-xs font-bold text-purple-900 block uppercase tracking-wider">Today's Action Reminder</span>
                <p className="text-xs text-purple-950 font-semibold">{insight.reminder}</p>
              </div>
            </div>

            {/* Recommendation Card */}
            <div className="p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-100 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <span className="text-xs font-bold text-emerald-900 block uppercase tracking-wider">Tailored Tip</span>
                <p className="text-xs text-emerald-950 font-semibold">{insight.recommendation}</p>
              </div>
            </div>
          </div>
        ) : null}

        <div className="pt-2 flex justify-end border-t border-slate-100">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 transition-colors"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};

export default DailyInsightModal;
