import React, { useState } from 'react';
import { Bell, CheckCircle2, Circle, Pill, Syringe, Droplets, Flame } from 'lucide-react';
import toast from 'react-hot-toast';

const RemindersWidget = ({
  onOpenMedication,
  onOpenInsulin,
  onOpenWater,
  onOpenExercise,
}) => {
  const [completed, setCompleted] = useState({
    med1: false,
    insulin1: false,
    water1: true,
    walk1: false,
  });

  const toggleReminder = (key, label, openAction) => {
    const nextState = !completed[key];
    setCompleted((prev) => ({ ...prev, [key]: nextState }));
    if (nextState) {
      toast.success(`Completed: ${label}`);
    } else if (openAction) {
      openAction();
    }
  };

  const reminders = [
    { key: 'med1', title: 'Morning Metformin 500mg', time: '08:00 AM', type: 'Medicine', icon: Pill, color: 'text-purple-600 bg-purple-50', openAction: onOpenMedication },
    { key: 'insulin1', title: 'Pre-Lunch Rapid Insulin (4U)', time: '01:00 PM', type: 'Insulin', icon: Syringe, color: 'text-teal-600 bg-teal-50', openAction: onOpenInsulin },
    { key: 'water1', title: 'Midday Hydration Goal (500ml)', time: '03:30 PM', type: 'Water', icon: Droplets, color: 'text-sky-600 bg-sky-50', openAction: onOpenWater },
    { key: 'walk1', title: 'Post-Dinner 20m Brisk Walk', time: '08:30 PM', type: 'Exercise', icon: Flame, color: 'text-orange-600 bg-orange-50', openAction: onOpenExercise },
  ];

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Upcoming Health Reminders</h3>
            <p className="text-xs text-slate-500">Daily medication, insulin & activity schedule</p>
          </div>
        </div>
        <span className="text-xs font-bold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-full border border-purple-100">
          Today
        </span>
      </div>

      <div className="space-y-2.5">
        {reminders.map((rem) => {
          const Icon = rem.icon;
          const isDone = completed[rem.key];
          return (
            <div
              key={rem.key}
              onClick={() => toggleReminder(rem.key, rem.title, rem.openAction)}
              className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                isDone
                  ? 'bg-slate-50 border-slate-200/60 opacity-60'
                  : 'bg-white border-slate-200 hover:border-purple-300 shadow-2xs'
              }`}
            >
              <div className="flex items-center gap-3">
                <button type="button" className="text-slate-400 hover:text-purple-600">
                  {isDone ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <Circle className="w-5 h-5" />}
                </button>
                <div className={`p-2 rounded-xl ${rem.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <h4 className={`text-xs font-bold ${isDone ? 'line-through text-slate-500' : 'text-slate-900'}`}>
                    {rem.title}
                  </h4>
                  <span className="text-[10px] text-slate-400 font-medium">{rem.time} • {rem.type}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RemindersWidget;
