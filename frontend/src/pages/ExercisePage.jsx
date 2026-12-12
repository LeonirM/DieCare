import React, { useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import {
  useCurrentWeekExercise,
  useExerciseQuestionnaire,
  useGenerateExercisePlan,
  useCompleteExercise,
  useSkipExercise,
  useExerciseProgress,
} from '../hooks/useExerciseData';

import HorizontalExerciseSummary from '../components/exercise/HorizontalExerciseSummary';
import ThreeDayExerciseGrid from '../components/exercise/ThreeDayExerciseGrid';
import ExerciseDetailDrawer from '../components/exercise/ExerciseDetailDrawer';
import ExerciseQuestionnaireModal from '../components/exercise/ExerciseQuestionnaireModal';

import {
  Sparkles,
  Sliders,
  Dumbbell,
  Trophy,
  Flame,
  Activity,
  Award,
} from 'lucide-react';

const ExercisePage = () => {
  const { data: weekResponse, isLoading: weekLoading } = useCurrentWeekExercise();
  const { data: questionnaireResponse } = useExerciseQuestionnaire();
  const { data: progressResponse } = useExerciseProgress();

  const generatePlanMutation = useGenerateExercisePlan();
  const completeExerciseMutation = useCompleteExercise();
  const skipExerciseMutation = useSkipExercise();

  const weeklyPlan = weekResponse?.data || {};
  const dailyPlans = weeklyPlan.dailyPlans || [];
  const progressData = progressResponse?.data || {};

  const [selectedDate, setSelectedDate] = useState('');
  const [isQuestionnaireOpen, setIsQuestionnaireOpen] = useState(false);

  const [drawerState, setDrawerState] = useState({
    isOpen: false,
    date: '',
    slotName: '',
    exercise: null,
  });

  const todayStr = new Date().toISOString().split('T')[0];
  const activeDate =
    selectedDate && dailyPlans.some((dp) => dp.date === selectedDate)
      ? selectedDate
      : dailyPlans.some((dp) => dp.date === todayStr)
      ? todayStr
      : dailyPlans[0]?.date || todayStr;

  const currentDayPlan = dailyPlans.find((dp) => dp.date === activeDate) || dailyPlans[0] || {};

  // Handlers
  const handleRegeneratePlan = async () => {
    await generatePlanMutation.mutateAsync();
  };

  const handleSelectExercise = (date, slotName, exercise) => {
    setDrawerState({
      isOpen: true,
      date,
      slotName,
      exercise,
    });
  };

  const handleCompleteExercise = async (date, slotName, status = 'Completed') => {
    await completeExerciseMutation.mutateAsync({ date, slotName, status });
    if (drawerState.isOpen && drawerState.slotName === slotName) {
      setDrawerState((prev) => ({
        ...prev,
        exercise: prev.exercise ? { ...prev.exercise, status } : null,
      }));
    }
  };

  const handleSkipExercise = async (date, slotName) => {
    await skipExerciseMutation.mutateAsync({ date, slotName });
    if (drawerState.isOpen && drawerState.slotName === slotName) {
      setDrawerState((prev) => ({
        ...prev,
        exercise: prev.exercise ? { ...prev.exercise, status: 'Skipped' } : null,
      }));
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-6 pb-12 animate-fadeIn">
        {/* 1. Header Control Bar */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xs border border-slate-200/80 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-0.5 rounded-full text-[11px] font-black bg-blue-100 text-blue-800 border border-blue-200 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-blue-600" /> AI Physical Fitness Engine
                </span>
                <span className="px-3 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                  {weeklyPlan.weekStartDate || 'Today'} — {weeklyPlan.weekEndDate || '7 Days'}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                AI Exercise Planner & Physical Regimen
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 max-w-2xl font-medium">
                Personalized 7-day diabetes-safe exercise routines designed to enhance muscle glucose uptake, lower insulin resistance, and maintain joint health.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 self-start md:self-center">
              <button
                onClick={() => setIsQuestionnaireOpen(true)}
                className="px-3.5 py-2.5 rounded-2xl bg-slate-100 text-slate-700 font-bold text-xs hover:bg-slate-200 transition-colors flex items-center gap-1.5 border border-slate-200"
              >
                <Sliders className="w-4 h-4 text-blue-600" /> Edit Preferences
              </button>

              <button
                onClick={handleRegeneratePlan}
                disabled={generatePlanMutation.isPending}
                className="px-4 py-2.5 rounded-2xl bg-blue-600 text-white font-bold text-xs shadow-xs hover:bg-blue-700 transition-all flex items-center gap-2 disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                {generatePlanMutation.isPending ? 'Generating Plan...' : 'Generate New Plan'}
              </button>
            </div>
          </div>
        </div>

        {/* 2. Top Horizontal Today Summary */}
        <HorizontalExerciseSummary currentDayPlan={currentDayPlan} progressData={progressData} />

        {/* 3. Achievements Badges Row */}
        {progressData.badges?.length > 0 && (
          <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-2xs space-y-3">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-500" />
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-700">Earned Fitness Badges</h4>
            </div>
            <div className="flex flex-wrap gap-2">
              {progressData.badges.map((b) => (
                <div key={b.badgeId} className="px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center gap-2">
                  <span className="text-base">{b.icon}</span>
                  <div>
                    <span className="text-xs font-black text-amber-900 block">{b.title}</span>
                    <span className="text-[10px] text-amber-700 font-medium">{b.description}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. 3-Day Focus Matrix Grid */}
        {weekLoading ? (
          <div className="h-96 bg-white rounded-3xl p-8 border border-slate-200/80 animate-pulse flex items-center justify-center text-xs text-slate-400">
            Loading personalized 3-day exercise matrix...
          </div>
        ) : (
          <ThreeDayExerciseGrid
            dailyPlans={dailyPlans}
            activeDate={activeDate}
            onSelectExercise={handleSelectExercise}
          />
        )}

        {/* Exercise Detail Slide-Over Drawer */}
        <ExerciseDetailDrawer
          isOpen={drawerState.isOpen}
          onClose={() => setDrawerState({ isOpen: false, date: '', slotName: '', exercise: null })}
          exerciseData={drawerState}
          onCompleteExercise={handleCompleteExercise}
          onSkipExercise={handleSkipExercise}
        />

        {/* Questionnaire Modal */}
        <ExerciseQuestionnaireModal
          isOpen={isQuestionnaireOpen}
          onClose={() => setIsQuestionnaireOpen(false)}
          initialData={questionnaireResponse?.data}
        />
      </div>
    </DashboardLayout>
  );
};

export default ExercisePage;
