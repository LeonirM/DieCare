import React from 'react';
import { Award, Sparkles } from 'lucide-react';

const AchievementsGrid = ({ achievements = [] }) => {
  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-4">
      <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
        <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
          <Award className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-900">Unlocked Patient Achievements & Streaks</h3>
          <p className="text-xs text-slate-500">Milestones achieved on your metabolic health journey</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {achievements.map((ach) => (
          <div
            key={ach._id || ach.title}
            className="p-4 rounded-2xl bg-gradient-to-br from-amber-50/50 to-orange-50/50 border border-amber-200/80 flex items-start gap-3.5"
          >
            <span className="text-3xl">{ach.icon || '🏆'}</span>
            <div>
              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-extrabold uppercase">
                {ach.category}
              </span>
              <h4 className="text-sm font-extrabold text-slate-900 mt-1">{ach.title}</h4>
              <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{ach.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AchievementsGrid;
