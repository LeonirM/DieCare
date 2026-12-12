import React from 'react';
import { Clock, Activity, Footprints, Flame, Zap } from 'lucide-react';

const ActivityTimeline = ({ timeline }) => {
  if (!timeline || timeline.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 text-base">Today's Activity Timeline</h3>
            <p className="text-xs text-slate-500 font-medium">Real-time movement events</p>
          </div>
        </div>

        <div className="py-8 text-center text-slate-400">
          <p className="text-xs font-semibold">No activity sessions recorded for today yet</p>
          <p className="text-[11px] mt-1 text-slate-400">Sync with Google Fit to see your daily movement timeline.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
          <Clock className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-extrabold text-slate-900 text-base">Today's Activity Timeline</h3>
          <p className="text-xs text-slate-500 font-medium">Real-time movement and session log</p>
        </div>
      </div>

      <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100">
        {timeline.map((item) => (
          <div key={item.id} className="relative flex items-start gap-4 group">
            <div className="absolute -left-6 top-1 w-5 h-5 rounded-full bg-indigo-500 ring-4 ring-white flex items-center justify-center text-white shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-white" />
            </div>

            <div className="flex-1 bg-slate-50/80 hover:bg-slate-100/80 p-3.5 rounded-2xl border border-slate-100 transition-colors">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-slate-900">{item.title}</span>
                <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1 bg-white px-2 py-0.5 rounded-full border border-slate-200">
                  <Clock className="w-3 h-3" /> {item.time}
                </span>
              </div>
              <p className="text-xs font-semibold text-slate-600 mt-1">{item.subtitle}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ActivityTimeline;
