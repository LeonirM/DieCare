import React from 'react';
import {
  X,
  Clock,
  Flame,
  CheckCircle2,
  XCircle,
  ShieldAlert,
  Info,
  Dumbbell,
  HeartPulse,
  Sparkles,
} from 'lucide-react';

const SLOT_TITLES = {
  warmup: 'Warm-up Routine',
  mainWorkout: 'Main Workout',
  walkingGoal: 'Walking Goal',
  stretching: 'Stretching Routine',
  cooldown: 'Cool Down Routine',
};

const SLOT_ICONS = {
  warmup: '🧘‍♂️',
  mainWorkout: '🏋️‍♂️',
  walkingGoal: '🚶‍♂️',
  stretching: '🤸‍♂️',
  cooldown: '💨',
};

const ExerciseDetailDrawer = ({
  isOpen,
  onClose,
  exerciseData, // { date, slotName, exercise }
  onCompleteExercise,
  onSkipExercise,
}) => {
  if (!isOpen || !exerciseData || !exerciseData.exercise) return null;

  const { date, slotName, exercise } = exerciseData;
  const icon = SLOT_ICONS[slotName] || '🏋️‍♂️';
  const slotTitle = SLOT_TITLES[slotName] || 'Exercise Slot';
  const name = exercise.exerciseName || 'Scheduled Exercise';

  const isCompleted = exercise.status === 'Completed';
  const isSkipped = exercise.status === 'Skipped';

  return (
    <div className="fixed inset-0 z-50 overflow-hidden animate-fadeIn">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity" onClick={onClose} />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl border-l border-slate-200 flex flex-col justify-between">
          {/* Drawer Top Header */}
          <div className="p-6 bg-slate-900 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 -mt-6 -mr-6 w-32 h-32 bg-blue-500/20 rounded-full blur-2xl pointer-events-none" />

            <div className="relative z-10 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="text-2xl">{icon}</span>
                <div>
                  <span className="text-xs font-extrabold uppercase text-blue-400 tracking-wider">
                    {slotTitle} • {date}
                  </span>
                  <h3 className="text-xl font-extrabold text-white leading-tight">
                    {name}
                  </h3>
                </div>
              </div>

              <button onClick={onClose} className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Drawer Body */}
          <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-800">
            {/* Status & Diabetes Safety Badge */}
            <div className="flex items-center justify-between gap-3">
              <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-blue-50 text-blue-700 border border-blue-200 flex items-center gap-1">
                <HeartPulse className="w-3.5 h-3.5 text-blue-600" /> Diabetes-Safe
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => onCompleteExercise(date, slotName, 'Completed')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1 border transition-all ${
                    isCompleted
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-emerald-50 hover:text-emerald-700'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                </button>

                <button
                  onClick={() => onSkipExercise(date, slotName)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1 border transition-all ${
                    isSkipped
                      ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-rose-50 hover:text-rose-700'
                  }`}
                >
                  <XCircle className="w-3.5 h-3.5" /> Skip
                </button>
              </div>
            </div>

            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-4 gap-2 text-center text-xs">
              <div className="p-2.5 rounded-2xl bg-amber-50 border border-amber-100">
                <span className="text-[10px] text-amber-700 font-bold uppercase block">Calories</span>
                <span className="font-black text-amber-900 text-sm mt-0.5 block">{exercise.caloriesBurned || 45}</span>
                <span className="text-[9px] text-amber-600">kcal</span>
              </div>

              <div className="p-2.5 rounded-2xl bg-blue-50 border border-blue-100">
                <span className="text-[10px] text-blue-700 font-bold uppercase block">Duration</span>
                <span className="font-black text-blue-900 text-sm mt-0.5 block">{exercise.durationMins || 15}</span>
                <span className="text-[9px] text-blue-600">Mins</span>
              </div>

              <div className="p-2.5 rounded-2xl bg-indigo-50 border border-indigo-100">
                <span className="text-[10px] text-indigo-700 font-bold uppercase block">Sets</span>
                <span className="font-black text-indigo-900 text-sm mt-0.5 block">{exercise.sets || 1}</span>
                <span className="text-[9px] text-indigo-600">{exercise.repetitionRange || '10-12'}</span>
              </div>

              <div className="p-2.5 rounded-2xl bg-teal-50 border border-teal-100">
                <span className="text-[10px] text-teal-700 font-bold uppercase block">Difficulty</span>
                <span className="font-black text-teal-900 text-xs mt-1 block">{exercise.difficulty || 'Beginner'}</span>
              </div>
            </div>

            {/* Target Muscle Area */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs">
              <div>
                <span className="text-slate-400 block text-[10px] font-bold uppercase">Target Muscle Area</span>
                <strong className="text-slate-900 text-sm font-black">{exercise.targetBodyArea || 'Full Body'}</strong>
              </div>
            </div>

            {/* Step-by-Step Instructions */}
            {exercise.instructions?.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-extrabold uppercase text-slate-400 tracking-wider">
                  Step-by-Step Instructions
                </h4>
                <ol className="space-y-2 text-xs font-medium text-slate-700">
                  {exercise.instructions.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 bg-slate-50 p-2.5 rounded-xl border border-slate-200/60">
                      <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 font-black text-[11px] flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {/* Clinical Benefits */}
            {exercise.benefits && (
              <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-100 text-xs text-blue-900 space-y-1">
                <span className="font-extrabold text-blue-700 uppercase tracking-wider text-[10px] flex items-center gap-1">
                  <Info className="w-3.5 h-3.5 text-blue-600" /> Metabolic & Glycemic Benefits
                </span>
                <p className="leading-relaxed text-blue-950 font-medium">{exercise.benefits}</p>
              </div>
            )}

            {/* Diabetes Safety Precautions */}
            {exercise.safetyPrecautions?.length > 0 && (
              <div className="p-4 rounded-2xl bg-rose-50/70 border border-rose-200/70 text-xs text-rose-900 space-y-2">
                <span className="font-extrabold text-rose-800 uppercase tracking-wider text-[10px] flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-600" /> Safety & Hypoglycemia Precautions
                </span>
                <ul className="space-y-1 text-xs font-medium text-rose-950">
                  {exercise.safetyPrecautions.map((prec, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="text-rose-600 font-bold">•</span>
                      <span>{prec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Footer Bar */}
          <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
            <button
              onClick={() => {
                onClose();
                onCompleteExercise(date, slotName, 'Completed');
              }}
              className="flex-1 px-4 py-2.5 rounded-2xl bg-blue-600 text-white font-bold text-xs hover:bg-blue-700 transition-colors flex items-center justify-center gap-1.5 shadow-xs"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-300" /> Mark as Completed
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExerciseDetailDrawer;
