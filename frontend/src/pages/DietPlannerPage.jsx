import React, { useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import {
  useCurrentWeekDiet,
  useDietQuestionnaire,
  useGenerateWeeklyDiet,
  useCompleteMeal,
} from '../hooks/useDietPlannerData';

// Custom Healthcare Planner Components
import HorizontalTodaySummary from '../components/diet/HorizontalTodaySummary';
import ThreeDayCalendarGrid from '../components/diet/ThreeDayCalendarGrid';
import MealDetailDrawer from '../components/diet/MealDetailDrawer';
import MacroSummaryCards from '../components/diet/MacroSummaryCards';
import CollapsibleClinicalGuidance from '../components/diet/CollapsibleClinicalGuidance';

// Modals
import DietQuestionnaireModal from '../components/diet/DietQuestionnaireModal';
import ReplaceMealModal from '../components/diet/ReplaceMealModal';
import EditMealModal from '../components/diet/EditMealModal';
import ShoppingListModal from '../components/diet/ShoppingListModal';

import {
  Sparkles,
  ShoppingBag,
  Sliders,
  Calendar,
  Utensils,
} from 'lucide-react';

const DietPlannerPage = () => {
  const { data: weekResponse, isLoading: weekLoading } = useCurrentWeekDiet();
  const { data: questionnaireResponse } = useDietQuestionnaire();
  const generateDietMutation = useGenerateWeeklyDiet();
  const completeMealMutation = useCompleteMeal();

  const weeklyPlan = weekResponse?.data?.weeklyPlan || weekResponse?.data || weekResponse?.weeklyPlan || {};
  const dailyPlans = weeklyPlan.dailyPlans || [];

  // Active Date State
  const [selectedDate, setSelectedDate] = useState('');

  // Modals state
  const [isQuestionnaireOpen, setIsQuestionnaireOpen] = useState(false);
  const [isShoppingListOpen, setIsShoppingListOpen] = useState(false);

  // Drawer State for Meal Details
  const [drawerState, setDrawerState] = useState({
    isOpen: false,
    date: '',
    mealType: '',
    meal: null,
  });

  // Replace Meal Modal state
  const [replaceTarget, setReplaceTarget] = useState({
    isOpen: false,
    mealType: '',
    meal: null,
    date: '',
  });

  // Edit Meal Modal state
  const [editTarget, setEditTarget] = useState({
    isOpen: false,
    mealType: '',
    meal: null,
    date: '',
  });

  // Active Date Fallback
  const todayStr = new Date().toISOString().split('T')[0];
  const activeDate =
    (selectedDate && dailyPlans.some((dp) => dp.date === selectedDate))
      ? selectedDate
      : dailyPlans.some((dp) => dp.date === todayStr)
      ? todayStr
      : dailyPlans[0]?.date || todayStr;

  const currentDayPlan = dailyPlans.find((dp) => dp.date === activeDate) || dailyPlans[0] || {};

  // Handlers
  const handleRegeneratePlan = async () => {
    await generateDietMutation.mutateAsync();
  };

  const handleCompleteMeal = async (date, mealType, status) => {
    const targetDate = date || activeDate;
    await completeMealMutation.mutateAsync({
      date: targetDate,
      mealType,
      status,
    });
    // Update active drawer state if open
    if (drawerState.isOpen && drawerState.mealType === mealType) {
      setDrawerState((prev) => ({
        ...prev,
        meal: prev.meal ? { ...prev.meal, status } : null,
      }));
    }
  };

  const handleSelectMeal = (date, mealType, meal) => {
    setDrawerState({
      isOpen: true,
      date,
      mealType,
      meal,
    });
  };

  const handleOpenReplaceModal = (mealType, meal, date) => {
    setReplaceTarget({
      isOpen: true,
      mealType,
      meal,
      date: date || activeDate,
    });
  };

  const handleOpenEditModal = (mealType, meal, date) => {
    setEditTarget({
      isOpen: true,
      mealType,
      meal,
      date: date || activeDate,
    });
  };

  const weeklySummary = weeklyPlan.weeklySummary || {};
  const recs = weeklyPlan.recommendations || {};

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-6 pb-12 animate-fadeIn">
        {/* 1. Top Healthcare Header Bar */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xs border border-slate-200/80 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-0.5 rounded-full text-[11px] font-black bg-blue-100 text-blue-800 border border-blue-200 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-blue-600" /> Clinical AI Nutrition Engine
                </span>
                <span className="px-3 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                  {weeklyPlan.weekStartDate || 'Today'} — {weeklyPlan.weekEndDate || '7 Days'}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                AI Diet Planner & 3-Day Focus Matrix
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 max-w-2xl font-medium">
                Clinically tailored 6-meal daily plans designed for low glycemic index, optimal post-prandial sugar control, and personalized dietary preferences.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 self-start md:self-center">
              <button
                onClick={() => setIsQuestionnaireOpen(true)}
                className="px-3.5 py-2.5 rounded-2xl bg-slate-100 text-slate-700 font-bold text-xs hover:bg-slate-200 transition-colors flex items-center gap-1.5 border border-slate-200"
              >
                <Sliders className="w-4 h-4 text-blue-600" /> Edit Preferences
              </button>

              <button
                onClick={() => setIsShoppingListOpen(true)}
                className="px-3.5 py-2.5 rounded-2xl bg-amber-50 text-amber-800 font-bold text-xs hover:bg-amber-100 transition-colors flex items-center gap-1.5 border border-amber-200"
              >
                <ShoppingBag className="w-4 h-4 text-amber-600" /> Grocery List
              </button>

              <button
                onClick={handleRegeneratePlan}
                disabled={generateDietMutation.isPending}
                className="px-4 py-2.5 rounded-2xl bg-blue-600 text-white font-bold text-xs shadow-xs hover:bg-blue-700 transition-all flex items-center gap-2 disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                {generateDietMutation.isPending ? 'Generating Plan...' : 'Generate New Diet'}
              </button>
            </div>
          </div>
        </div>

        {/* 2. Top Horizontal Today Summary Bar */}
        <HorizontalTodaySummary
          currentDayPlan={currentDayPlan}
          targetCalories={weeklySummary.avgCalories || 1700}
          waterGoal={questionnaireResponse?.data?.waterGoal || 2.5}
        />

        {/* 3. Compact Macro Summary Cards */}
        <MacroSummaryCards summary={currentDayPlan?.nutritionSummary || weeklySummary} />

        {/* 4. 3-Day Focus Matrix Grid */}
        {weekLoading ? (
          <div className="h-96 bg-white rounded-3xl p-8 border border-slate-200/80 animate-pulse flex items-center justify-center text-xs text-slate-400">
            Loading clinical 3-day matrix...
          </div>
        ) : (
          <ThreeDayCalendarGrid
            dailyPlans={dailyPlans}
            activeDate={activeDate}
            onSelectMeal={handleSelectMeal}
            onOpenReplaceModal={handleOpenReplaceModal}
          />
        )}

        {/* 5. Collapsible Clinical Guidance Accordion */}
        <CollapsibleClinicalGuidance recommendations={recs} />

        {/* Meal Details Side Drawer */}
        <MealDetailDrawer
          isOpen={drawerState.isOpen}
          onClose={() => setDrawerState({ isOpen: false, date: '', mealType: '', meal: null })}
          mealData={drawerState}
          onCompleteMeal={handleCompleteMeal}
          onOpenReplaceModal={handleOpenReplaceModal}
          onOpenEditModal={handleOpenEditModal}
        />

        {/* Preferences Questionnaire Modal */}
        <DietQuestionnaireModal
          isOpen={isQuestionnaireOpen}
          onClose={() => setIsQuestionnaireOpen(false)}
          initialData={questionnaireResponse?.data}
        />

        {/* Shopping List Modal */}
        <ShoppingListModal
          isOpen={isShoppingListOpen}
          onClose={() => setIsShoppingListOpen(false)}
        />

        {/* Single Meal AI Replace Modal */}
        <ReplaceMealModal
          isOpen={replaceTarget.isOpen}
          onClose={() => setReplaceTarget({ isOpen: false, mealType: '', meal: null, date: '' })}
          mealType={replaceTarget.mealType}
          meal={replaceTarget.meal}
          date={replaceTarget.date || activeDate}
        />

        {/* Manual Edit Meal Modal */}
        <EditMealModal
          isOpen={editTarget.isOpen}
          onClose={() => setEditTarget({ isOpen: false, mealType: '', meal: null, date: '' })}
          mealType={editTarget.mealType}
          meal={editTarget.meal}
          date={editTarget.date || activeDate}
        />
      </div>
    </DashboardLayout>
  );
};

export default DietPlannerPage;
