import React from 'react';
import { 
  Clock, 
  CheckCircle2, 
  XCircle, 
  BellOff, 
  Activity, 
  Pill, 
  Syringe, 
  Utensils, 
  Flame, 
  Droplet 
} from 'lucide-react';
import { useLogMedicationAdherence } from '../../hooks/useMedicationData';
import { useLogInsulinDose } from '../../hooks/useInsulinData';

const TodayTimelineWidget = ({ timeline = [], isLoading }) => {
  const logMedMutation = useLogMedicationAdherence();
  const logInsulinMutation = useLogInsulinDose();

  const getIcon = (type) => {
    switch (type) {
      case 'Medicine': return <Pill className="w-4 h-4 text-blue-600" />;
      case 'Insulin': return <Syringe className="w-4 h-4 text-cyan-600" />;
      case 'Blood Sugar': return <Activity className="w-4 h-4 text-rose-600" />;
      case 'Meals': return <Utensils className="w-4 h-4 text-amber-600" />;
      case 'Exercise': return <Flame className="w-4 h-4 text-orange-600" />;
      case 'Water': return <Droplet className="w-4 h-4 text-sky-600" />;
      default: return <Clock className="w-4 h-4 text-slate-600" />;
    }
  };

  const handleAction = async (item, actionStatus) => {
    if (item.type === 'Medicine') {
      await logMedMutation.mutateAsync({
        medicationId: item.refId,
        medicineName: item.title,
        dosage: '1 Dose',
        status: actionStatus,
      });
    } else if (item.type === 'Insulin') {
      await logInsulinMutation.mutateAsync({
        insulinScheduleId: item.refId,
        insulinName: item.title,
        units: 10,
        status: actionStatus,
      });
    }
  };

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-indigo-50 text-indigo-600">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Today's 24-Hour Health Timeline</h3>
            <p className="text-xs text-slate-500">Chronological schedule of medications, doses, and health checks</p>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="py-12 text-center text-slate-400 text-xs animate-pulse">Loading timeline schedule...</div>
      ) : timeline.length === 0 ? (
        <div className="py-12 text-center text-slate-400 text-xs font-medium">
          No reminders or medication schedules logged for today.
        </div>
      ) : (
        <div className="relative pl-6 space-y-6 before:absolute before:left-3 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-100">
          {timeline.map((item, index) => (
            <div key={item.id || index} className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50/70 hover:bg-slate-50 border border-slate-100 transition-all">
              {/* Timeline Bullet */}
              <div className="absolute -left-6 top-5 w-6 h-6 rounded-full bg-white border-2 border-indigo-600 flex items-center justify-center shadow-xs">
                <div className="w-2 h-2 rounded-full bg-indigo-600" />
              </div>

              <div className="flex items-center gap-3.5">
                <div className="p-2.5 rounded-xl bg-white shadow-xs border border-slate-100">
                  {getIcon(item.type)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md">
                      {item.time}
                    </span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      {item.type}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 mt-1">{item.title}</h4>
                  <p className="text-xs text-slate-500">{item.subtitle}</p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 self-end sm:self-auto">
                <button
                  onClick={() => handleAction(item, 'Taken')}
                  disabled={logMedMutation.isPending || logInsulinMutation.isPending}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1 shadow-xs transition-colors"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Taken
                </button>
                <button
                  onClick={() => handleAction(item, 'Skipped')}
                  disabled={logMedMutation.isPending || logInsulinMutation.isPending}
                  className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 text-xs font-semibold flex items-center gap-1 transition-colors"
                >
                  <XCircle className="w-3.5 h-3.5" /> Skip
                </button>
                <button
                  onClick={() => handleAction(item, 'Snoozed')}
                  disabled={logMedMutation.isPending || logInsulinMutation.isPending}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold flex items-center gap-1 transition-colors"
                >
                  <BellOff className="w-3.5 h-3.5" /> Snooze
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TodayTimelineWidget;
