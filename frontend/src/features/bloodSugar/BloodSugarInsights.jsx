import React from 'react';
import { Sparkles, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react';

const BloodSugarInsights = ({ statistics = {} }) => {
  const average = statistics?.average || 0;
  const timeInRange = statistics?.timeInRange || 0;

  const insights = [];

  if (timeInRange >= 80) {
    insights.push({
      id: 1,
      type: 'success',
      title: 'Excellent Glycemic Stability',
      message: `Your time-in-range is at ${timeInRange}%. Blood sugar levels are remarkably stable.`,
    });
  } else if (timeInRange < 50 && timeInRange > 0) {
    insights.push({
      id: 2,
      type: 'warning',
      title: 'Glycemic Variability Notice',
      message: `Your time-in-range is ${timeInRange}%. High fluctuations detected post meals.`,
    });
  }

  if (average > 140) {
    insights.push({
      id: 3,
      type: 'warning',
      title: 'Post-Meal Sugar Elevation',
      message: `Average blood sugar is ${average} mg/dL. Consider reducing carb portion sizes at dinner.`,
    });
  } else if (average > 0) {
    insights.push({
      id: 4,
      type: 'success',
      title: 'Average Glucose Progress',
      message: `Average sugar level of ${average} mg/dL is well within target glycemic parameters.`,
    });
  }

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-4">
      <div className="flex items-center gap-2.5">
        <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-900">Clinical Blood Sugar Insights</h3>
          <p className="text-xs text-slate-500">Automated pattern recognition & glycemic advice</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {insights.map((ins) => (
          <div
            key={ins.id}
            className={`p-4 rounded-2xl border transition-all ${
              ins.type === 'success'
                ? 'bg-emerald-50/60 border-emerald-200 text-emerald-900'
                : 'bg-amber-50/60 border-amber-200 text-amber-900'
            }`}
          >
            <h4 className="text-xs font-bold flex items-center gap-1.5 mb-1">
              {ins.type === 'success' ? <CheckCircle className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-amber-600" />}
              {ins.title}
            </h4>
            <p className="text-xs opacity-90 leading-relaxed font-normal">{ins.message}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BloodSugarInsights;
