import React from 'react';
import { Clock, Activity, Pill, Syringe, Utensils, Flame, Droplet } from 'lucide-react';

const GroupedHealthTimeline = ({ groupedTimeline = {}, isLoading }) => {
  const getIcon = (type) => {
    switch (type) {
      case 'Blood Sugar': return <Activity className="w-4 h-4 text-rose-600" />;
      case 'Medicine': return <Pill className="w-4 h-4 text-blue-600" />;
      case 'Insulin': return <Syringe className="w-4 h-4 text-cyan-600" />;
      case 'Meals': return <Utensils className="w-4 h-4 text-amber-600" />;
      case 'Exercise': return <Flame className="w-4 h-4 text-orange-600" />;
      case 'Water': return <Droplet className="w-4 h-4 text-sky-600" />;
      default: return <Clock className="w-4 h-4 text-slate-600" />;
    }
  };

  const dateKeys = Object.keys(groupedTimeline);

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-indigo-50 text-indigo-600">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Grouped Historical Health Timeline</h3>
            <p className="text-xs text-slate-500">Date-by-date chronological archive of all medical entries</p>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="py-12 text-center text-slate-400 text-xs animate-pulse">Loading health timeline...</div>
      ) : dateKeys.length === 0 ? (
        <div className="py-12 text-center text-slate-400 text-xs font-medium">
          No historical health events recorded.
        </div>
      ) : (
        <div className="space-y-8">
          {dateKeys.map((date) => (
            <div key={date} className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-xl bg-slate-900 text-white font-extrabold text-xs shadow-2xs">
                  {date}
                </span>
                <div className="h-0.5 flex-1 bg-slate-100" />
              </div>

              <div className="relative pl-6 space-y-3 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100">
                {groupedTimeline[date].map((ev, index) => (
                  <div
                    key={ev.id || index}
                    className="relative flex items-center justify-between p-3.5 rounded-2xl bg-slate-50/80 border border-slate-100 hover:bg-slate-50 transition-all text-xs"
                  >
                    <div className="absolute -left-6 top-4 w-5 h-5 rounded-full bg-white border-2 border-indigo-600 flex items-center justify-center">
                      <div className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-white shadow-2xs border border-slate-100">
                        {getIcon(ev.type)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900">{ev.title}</span>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{ev.type}</span>
                        </div>
                        <span className="text-[10px] text-slate-400">{ev.time}</span>
                      </div>
                    </div>

                    <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold text-[10px]">
                      {ev.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default GroupedHealthTimeline;
