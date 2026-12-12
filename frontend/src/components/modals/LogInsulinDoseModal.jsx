import React, { useState, useEffect } from 'react';
import { useLogInsulinDose } from '../../hooks/useInsulinData';
import { X, Syringe, CheckCircle2, XCircle } from 'lucide-react';

const LogInsulinDoseModal = ({ isOpen, onClose, targetItem = null }) => {
  const logMutation = useLogInsulinDose();

  const [units, setUnits] = useState(4);
  const [injectionSite, setInjectionSite] = useState('Abdomen');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (targetItem) {
      setUnits(targetItem.unitsTaken ?? targetItem.doseUnits ?? 4);
      setInjectionSite(targetItem.injectionSite || 'Abdomen');
      setNotes(targetItem.notes || '');
    }
  }, [targetItem, isOpen]);

  if (!isOpen || !targetItem) return null;

  const dateStr = targetItem.dateString || targetItem.date || new Date().toISOString().split('T')[0];
  const scheduledTime = targetItem.injectionTime || targetItem.scheduledTime || '08:00 AM';
  const insulinName = targetItem.insulinName || 'Insulin';
  const mealTiming = targetItem.mealTiming || targetItem.timing || 'Before Breakfast';
  const scheduleId = targetItem._id || targetItem.insulinScheduleId;

  const handleAction = async (actionStatus) => {
    try {
      await logMutation.mutateAsync({
        insulinScheduleId: scheduleId,
        insulinName: insulinName,
        units: actionStatus === 'Skipped' ? 0 : Number(units),
        date: dateStr,
        scheduledTime: scheduledTime,
        status: actionStatus,
        injectionSite: injectionSite,
        notes: notes,
      });
      onClose();
    } catch (err) {}
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 animate-fadeIn">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-600 text-white shadow-sm">
              <Syringe className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Log Insulin Dose</h3>
              <p className="text-xs text-slate-500">{dateStr} • {scheduledTime}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 pt-4">
          {/* Summary Banner */}
          <div className="p-4 rounded-2xl bg-cyan-50/60 border border-cyan-100 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-800 bg-cyan-100 px-2 py-0.5 rounded-full">
                {mealTiming}
              </span>
              <h4 className="text-base font-extrabold text-slate-900 mt-1">{insulinName}</h4>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Scheduled: {targetItem.doseUnits || units} Units at {scheduledTime}
              </p>
            </div>
          </div>

          {/* Units Taken Input */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
              Units Taken *
            </label>
            <div className="relative">
              <input
                type="number"
                step="0.5"
                min="0"
                max="100"
                value={units}
                onChange={(e) => setUnits(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-lg font-extrabold text-slate-900 outline-none focus:border-cyan-500"
              />
              <span className="absolute right-4 top-3.5 text-xs font-bold text-slate-400">Units</span>
            </div>
          </div>

          {/* Injection Site Selection */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
              Injection Site
            </label>
            <select
              value={injectionSite}
              onChange={(e) => setInjectionSite(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-white outline-none focus:border-cyan-500 font-medium text-slate-800"
            >
              <option value="Abdomen">Abdomen</option>
              <option value="Left Arm">Left Arm</option>
              <option value="Right Arm">Right Arm</option>
              <option value="Left Thigh">Left Thigh</option>
              <option value="Right Thigh">Right Thigh</option>
              <option value="Left Hip">Left Hip</option>
              <option value="Right Hip">Right Hip</option>
            </select>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 grid grid-cols-2 gap-3">
            <button
              type="button"
              disabled={logMutation.isPending}
              onClick={() => handleAction('Skipped')}
              className="w-full py-3 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-all disabled:opacity-50"
            >
              <XCircle className="w-4 h-4" />
              <span>Skip Dose</span>
            </button>

            <button
              type="button"
              disabled={logMutation.isPending}
              onClick={() => handleAction('Taken')}
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-500/20 flex items-center justify-center gap-1.5 transition-all disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Mark as Taken</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LogInsulinDoseModal;
