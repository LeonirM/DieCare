import React from 'react';
import { X, Calendar as CalendarIcon, Syringe, CheckCircle2, XCircle, AlertCircle, Clock } from 'lucide-react';

const getTimeInMinutes = (timeStr) => {
  if (!timeStr) return 0;
  const match = timeStr.match(/(\d+):(\d+)\s*(AM|PM)?/i);
  if (!match) return 0;
  let hrs = parseInt(match[1], 10);
  const mins = parseInt(match[2], 10);
  const ampm = match[3]?.toUpperCase();
  if (ampm === 'PM' && hrs < 12) hrs += 12;
  if (ampm === 'AM' && hrs === 12) hrs = 0;
  return hrs * 60 + mins;
};

const InsulinDayHistoryModal = ({ isOpen, onClose, dayData = null, onLogDose }) => {
  if (!isOpen || !dayData) return null;

  const { dateString, items = [] } = dayData;
  const todayStr = new Date().toISOString().split('T')[0];
  const isFutureDate = dateString > todayStr;

  // Sort items in ascending order by time
  const sortedItems = [...items].sort(
    (a, b) => getTimeInMinutes(a.injectionTime || a.scheduledTime) - getTimeInMinutes(b.injectionTime || b.scheduledTime)
  );

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Taken':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold">
            <CheckCircle2 className="w-3 h-3" /> Taken
          </span>
        );
      case 'Skipped':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-extrabold">
            <XCircle className="w-3 h-3" /> Skipped
          </span>
        );
      case 'Missed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-extrabold">
            <AlertCircle className="w-3 h-3" /> Missed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-extrabold">
            <Clock className="w-3 h-3 text-amber-500" /> Pending
          </span>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 animate-fadeIn">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-600 text-white shadow-sm">
              <CalendarIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Insulin Schedule & Log</h3>
              <p className="text-xs text-slate-500">{dateString}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 pt-4 max-h-[400px] overflow-y-auto custom-scrollbar">
          {sortedItems.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400 font-medium">
              No active insulin schedules configured for this date.
            </div>
          ) : (
            sortedItems.map((item, idx) => (
              <div
                key={item._id || idx}
                className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:shadow-xs transition-all space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Syringe className="w-4 h-4 text-cyan-600" />
                    <h4 className="text-sm font-extrabold text-slate-900">{item.insulinName}</h4>
                  </div>
                  {getStatusBadge(item.computedStatus)}
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 pt-1">
                  <div>
                    <span className="font-semibold text-slate-400 uppercase text-[10px]">Scheduled Time:</span>
                    <p className="font-bold text-slate-800">{item.injectionTime || item.scheduledTime}</p>
                  </div>

                  <div>
                    <span className="font-semibold text-slate-400 uppercase text-[10px]">Dose Timing:</span>
                    <p className="font-bold text-slate-800">{item.mealTiming || 'Before Meal'}</p>
                  </div>

                  <div>
                    <span className="font-semibold text-slate-400 uppercase text-[10px]">Units Taken:</span>
                    <p className="font-bold text-cyan-700">
                      {item.unitsLog !== undefined ? `${item.unitsLog} Units` : `${item.doseUnits} Units (Scheduled)`}
                    </p>
                  </div>

                  <div>
                    <span className="font-semibold text-slate-400 uppercase text-[10px]">Time Logged:</span>
                    <p className="font-medium text-slate-700">
                      {item.loggedTimestamp
                        ? new Date(item.loggedTimestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                        : 'Not Logged Yet'}
                    </p>
                  </div>
                </div>

                {/* Log Action Button */}
                {onLogDose && !isFutureDate && (
                  <div className="pt-2 flex justify-end">
                    <button
                      onClick={() => {
                        onClose();
                        onLogDose(item);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-xs shadow-2xs transition-all"
                    >
                      {item.computedStatus === 'Taken' ? 'Edit Dose Log' : 'Log Dose Status'}
                    </button>
                  </div>
                )}

                {isFutureDate && (
                  <div className="pt-1 flex justify-end">
                    <span className="text-[10px] font-semibold text-slate-400 italic">
                      Scheduled for future date
                    </span>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default InsulinDayHistoryModal;
