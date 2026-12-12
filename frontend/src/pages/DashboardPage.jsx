import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../layouts/DashboardLayout';
import { useDashboardSummary } from '../hooks/useDashboardData';

// Dashboard Features
import HealthScoreCard from '../features/dashboard/HealthScoreCard';
import QuickActions from '../features/dashboard/QuickActions';
import SummaryCardsGrid from '../features/dashboard/SummaryCardsGrid';
import WaterTrackerWidget from '../features/dashboard/WaterTrackerWidget';
import AIInsightCard from '../features/dashboard/AIInsightCard';
import TodayMealsWidget from '../features/dashboard/TodayMealsWidget';
import RemindersWidget from '../features/dashboard/RemindersWidget';
import TodayBloodSugarWidget from '../features/dashboard/TodayBloodSugarWidget';
import TodayInsulinWidget from '../features/dashboard/TodayInsulinWidget';

// Charts
import GlucoseTrendChart from '../components/charts/GlucoseTrendChart';
import WaterIntakeChart from '../components/charts/WaterIntakeChart';
import WeightTrendChart from '../components/charts/WeightTrendChart';
import ExerciseChart from '../components/charts/ExerciseChart';

// Modals
import LogGlucoseModal from '../components/modals/LogGlucoseModal';
import LogWaterModal from '../components/modals/LogWaterModal';
import LogMealModal from '../components/modals/LogMealModal';
import LogExerciseModal from '../components/modals/LogExerciseModal';
import LogWeightModal from '../components/modals/LogWeightModal';
import LogMedicationModal from '../components/modals/LogMedicationModal';
import LogInsulinModal from '../components/modals/LogInsulinModal';

const DashboardPage = () => {
  const { user } = useAuth();
  const { data, isLoading, refetch } = useDashboardSummary();

  // Modals state
  const [modalGlucoseOpen, setModalGlucoseOpen] = useState(false);
  const [modalWaterOpen, setModalWaterOpen] = useState(false);
  const [modalMealOpen, setModalMealOpen] = useState(false);
  const [modalExerciseOpen, setModalExerciseOpen] = useState(false);
  const [modalWeightOpen, setModalWeightOpen] = useState(false);
  const [modalMedicationOpen, setModalMedicationOpen] = useState(false);
  const [modalInsulinOpen, setModalInsulinOpen] = useState(false);

  // Time-based Greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const summaryData = data?.data || {};

  return (
    <DashboardLayout>
      <div className="space-y-8 animate-fadeIn">
        {/* Dynamic Time Greeting Banner */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {getGreeting()}, <span className="text-blue-600">{user?.fullName || 'Patient'}</span> 👋
            </h1>
            <p className="text-slate-500 text-xs sm:text-sm mt-1">
              Here is your daily clinical health & glycemic overview for today.
            </p>
          </div>

          <button
            onClick={() => refetch()}
            className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold text-xs transition-colors shadow-2xs"
          >
            🔄 Sync Data
          </button>
        </div>

        {/* 1. Circular Health Score Card */}
        <HealthScoreCard healthScore={summaryData.healthScore} />

        {/* 2. Quick Action Bar */}
        <QuickActions
          onOpenWater={() => setModalWaterOpen(true)}
        />

        {/* 3. Summary Metric Cards Grid (8 Cards) */}
        <SummaryCardsGrid summaryCards={summaryData.summaryCards} isLoading={isLoading} />

        {/* Today's Blood Sugar & Today's Insulin Overview Widgets */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TodayBloodSugarWidget onOpenGlucoseModal={() => setModalGlucoseOpen(true)} />
          <TodayInsulinWidget onOpenLogDose={() => setModalInsulinOpen(true)} />
        </div>

        {/* 4. Glucose Trend Chart (ApexCharts with 7d/30d/90d filter) */}
        <GlucoseTrendChart />

        {/* 5. Two Column Grid: AI Insights & Water Tracker */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <AIInsightCard insights={summaryData.aiInsights} />
          </div>
          <div>
            <WaterTrackerWidget
              totalWaterMl={summaryData.summaryCards?.todayWaterMl}
              waterGoalMl={summaryData.summaryCards?.waterGoalMl}
            />
          </div>
        </div>

        {/* 6. Multi-Chart Grid: Water, Exercise, Weight */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <WaterIntakeChart />
          <ExerciseChart />
          <WeightTrendChart />
        </div>

        {/* 7. Today's Meals & Upcoming Reminders */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TodayMealsWidget
            meals={summaryData.todayMeals}
            onOpenMealModal={() => setModalMealOpen(true)}
          />
          <RemindersWidget
            onOpenMedication={() => setModalMedicationOpen(true)}
            onOpenInsulin={() => setModalInsulinOpen(true)}
            onOpenWater={() => setModalWaterOpen(true)}
            onOpenExercise={() => setModalExerciseOpen(true)}
          />
        </div>
      </div>

      {/* Modals Container */}
      <LogGlucoseModal isOpen={modalGlucoseOpen} onClose={() => setModalGlucoseOpen(false)} />
      <LogWaterModal isOpen={modalWaterOpen} onClose={() => setModalWaterOpen(false)} />
      <LogMealModal isOpen={modalMealOpen} onClose={() => setModalMealOpen(false)} />
      <LogExerciseModal isOpen={modalExerciseOpen} onClose={() => setModalExerciseOpen(false)} />
      <LogWeightModal isOpen={modalWeightOpen} onClose={() => setModalWeightOpen(false)} />
      <LogMedicationModal isOpen={modalMedicationOpen} onClose={() => setModalMedicationOpen(false)} />
      <LogInsulinModal isOpen={modalInsulinOpen} onClose={() => setModalInsulinOpen(false)} />
    </DashboardLayout>
  );
};

export default DashboardPage;
