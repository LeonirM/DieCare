import React from 'react';
import { Sparkles, AlertTriangle, CheckCircle, Info, BellRing } from 'lucide-react';

const AIInsightCard = ({ insights = [] }) => {
  const getBadgeStyle = (type) => {
    switch (type) {
      case 'alert':
        return { bg: 'bg-rose-50 border-rose-100 text-rose-700', icon: AlertTriangle, iconColor: 'text-rose-600' };
      case 'warning':
        return { bg: 'bg-amber-50 border-amber-100 text-amber-700', icon: BellRing, iconColor: 'text-amber-600' };
      case 'success':
        return { bg: 'bg-emerald-50 border-emerald-100 text-emerald-700', icon: CheckCircle, iconColor: 'text-emerald-600' };
      default:
        return { bg: 'bg-blue-50 border-blue-100 text-blue-700', icon: Info, iconColor: 'text-blue-600' };
    }
  };

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">AI Clinical Rule Insights</h3>
            <p className="text-xs text-slate-500">Real-time health feedback calculated from today's logs</p>
          </div>
        </div>
        <span className="text-[10px] uppercase font-bold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full">
          Rule-Based Engine
        </span>
      </div>

      <div className="space-y-3">
        {insights.length === 0 ? (
          <div className="p-4 rounded-2xl bg-slate-50 text-center text-xs text-slate-500 font-medium">
            Log your blood sugar, water, and exercise to generate personalized health insights.
          </div>
        ) : (
          insights.map((ins) => {
            const style = getBadgeStyle(ins.type);
            const Icon = style.icon;
            return (
              <div
                key={ins.id}
                className={`p-4 rounded-2xl border ${style.bg} transition-all flex items-start gap-3.5`}
              >
                <div className="p-2 rounded-xl bg-white/80 shadow-2xs">
                  <Icon className={`w-4 h-4 ${style.iconColor}`} />
                </div>
                <div>
                  <h4 className="text-xs font-bold leading-tight mb-0.5">{ins.title}</h4>
                  <p className="text-xs opacity-90 leading-relaxed font-normal">{ins.message}</p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default AIInsightCard;
