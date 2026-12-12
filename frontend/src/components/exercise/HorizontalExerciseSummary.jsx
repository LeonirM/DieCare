import React from 'react';
import { Flame, CheckCircle2, Trophy, Clock, Sparkles, Activity } from 'lucide-react';

const HorizontalExerciseSummary = ({ currentDayPlan = {}, progressData = {} }) => {
  const slotsList = [
    { key: 'warmup', label: 'Warm-up', icon: '🧘‍♂️', item: currentDayPlan.warmup },
    { key: 'mainWorkout', label: 'Main Workout', icon: '🏋️‍♂️', item: currentDayPlan.mainWorkout },
    { key: 'walkingGoal', label: 'Walking Goal', icon: '🚶‍♂️', item: currentDayPlan.walkingGoal },
    { key: 'stretching', label: 'Stretching', icon: '🤸‍♂️', item: currentDayPlan.stretching },
    { key: 'cooldown', label: 'Cool Down', icon: '💨', item: currentDayPlan.cooldown },
  ];

  const completedCount = slotsList.filter((s) => s.item?.status === 'Completed').length;
  const burnedToday = slotsList.reduce((sum, s) => sum + (s.item?.status === 'Completed' ? s.item.caloriesBurned || 0 : 0), 0);
  const totalMinsToday = slotsList.reduce((sum, s) => sum + (s.item?.status === 'Completed' ? s.item.durationMins || 0 : 0), 0);
  const pct = Math.round((completedCount / 5) * 100);

  const nextSlot = slotsList.find((s) => s.item?.status !== 'Completed' && s.item?.status !== 'Skipped') || slotsList[0];

  const streak = progressData.currentStreak || 0;

  return (
    <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-xs border border-slate-200/80 space-y-4">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-2xl bg-blue-50 text-blue-600 border border-blue-100">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-900 tracking-tight">
              Today's Physical Activity & Metabolic Fitness
            </h3>
            <p className="text-xs text-slate-500 font-medium">Real-time daily exercise completion & energy expenditure</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-black text-blue-800 bg-blue-100/80 px-3 py-1 rounded-full border border-blue-200">
            {pct}% Complete
          </span>
        </div>
      </div>

      {/* 5 Cards Horizontal Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {/* Card 1: Calories Burned */}
        <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/70 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase text-amber-700 tracking-wider block">Calories Burned</span>
            <span className="text-xl font-black text-amber-950 mt-0.5 block">{burnedToday} kcal</span>
            <span className="text-[10px] font-bold text-amber-600">Daily Burn Target</span>
          </div>
          <div className="p-2.5 rounded-xl bg-amber-100 text-amber-700">
            <Flame className="w-5 h-5" />
          </div>
        </div>

        {/* Card 2: Active Streak */}
        <div className="p-4 rounded-2xl bg-orange-50/70 border border-orange-200/70 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase text-orange-700 tracking-wider block">Exercise Streak</span>
            <span className="text-xl font-black text-orange-950 mt-0.5 block">{streak} Days</span>
            <span className="text-[10px] font-bold text-orange-600">Best: {progressData.bestStreak || streak} Days</span>
          </div>
          <div className="p-2.5 rounded-xl bg-orange-100 text-orange-700">
            <Trophy className="w-5 h-5" />
          </div>
        </div>

        {/* Card 3: Completion Progress Bar */}
        <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200/70 flex flex-col justify-between space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase text-blue-700 tracking-wider">Today's Routine</span>
            <span className="text-xs font-black text-blue-950">{completedCount} / 5 Done</span>
          </div>
          <div className="h-2 rounded-full bg-blue-200/60 overflow-hidden">
            <div
              className="h-full bg-blue-600 rounded-full transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="text-[10px] font-bold text-blue-600">{5 - completedCount} exercises left</span>
        </div>

        {/* Card 4: Next Scheduled Exercise */}
        {nextSlot && (
          <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200/70 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="text-[10px] font-extrabold uppercase text-indigo-700 tracking-wider block">Up Next</span>
              <h5 className="text-xs font-black text-indigo-950 truncate mt-0.5">
                {nextSlot.item?.exerciseName || 'Scheduled Activity'}
              </h5>
              <span className="text-[10px] font-bold text-indigo-600">{nextSlot.label}</span>
            </div>
            <span className="text-2xl shrink-0">{nextSlot.icon}</span>
          </div>
        )}

        {/* Card 5: Active Minutes */}
        <div className="p-4 rounded-2xl bg-teal-50/70 border border-teal-200/70 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase text-teal-700 tracking-wider block">Active Minutes</span>
            <span className="text-xl font-black text-teal-950 mt-0.5 block">{totalMinsToday} Mins</span>
            <span className="text-[10px] font-bold text-teal-600">Logged Today</span>
          </div>
          <div className="p-2.5 rounded-xl bg-teal-100 text-teal-700">
            <Clock className="w-5 h-5" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default HorizontalExerciseSummary;
