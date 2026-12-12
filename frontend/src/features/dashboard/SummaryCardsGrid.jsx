import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Activity, 
  Flame, 
  Pill, 
  Droplets, 
  Syringe, 
  Utensils, 
  Zap, 
  Scale, 
  ArrowUpRight, 
  Info 
} from 'lucide-react';

const SummaryCardsGrid = ({ summaryCards, isLoading }) => {
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
          <div key={n} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm animate-pulse space-y-3">
            <div className="w-10 h-10 rounded-xl bg-slate-100" />
            <div className="h-4 bg-slate-100 rounded w-1/2" />
            <div className="h-6 bg-slate-100 rounded w-3/4" />
          </div>
        ))}
      </div>
    );
  }

  const cards = [
    {
      id: 'sugar',
      title: 'Latest Blood Sugar',
      value: summaryCards?.latestBloodSugar ? `${summaryCards.latestBloodSugar} mg/dL` : 'No reading yet',
      subtext: summaryCards?.latestBloodSugarMealTime ? `Context: ${summaryCards.latestBloodSugarMealTime}` : 'Log fasting or post-meal',
      icon: Activity,
      color: 'bg-blue-50 text-blue-600',
      badge: summaryCards?.latestBloodSugar > 140 ? 'High' : summaryCards?.latestBloodSugar < 70 ? 'Low' : 'Normal',
      badgeColor: summaryCards?.latestBloodSugar > 140 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800',
      path: '/dashboard/blood-sugar',
    },
    {
      id: 'hba1c',
      title: 'Estimated HbA1c',
      value: `${summaryCards?.estimatedHbA1c || 6.5}%`,
      subtext: 'Calculated 30-day average',
      icon: Flame,
      color: 'bg-rose-50 text-rose-600',
      badge: 'Target < 7.0%',
      badgeColor: 'bg-rose-100 text-rose-800',
      path: '/dashboard/blood-sugar',
    },
    {
      id: 'meds',
      title: 'Medicine Taken',
      value: `${summaryCards?.medsTakenCount || 0} Doses`,
      subtext: 'Prescribed medication logged',
      icon: Pill,
      color: 'bg-purple-50 text-purple-600',
      badge: summaryCards?.medsTakenCount > 0 ? 'Logged' : 'Pending',
      badgeColor: summaryCards?.medsTakenCount > 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600',
      path: '/dashboard/medications',
    },
    {
      id: 'water',
      title: 'Water Intake',
      value: `${((summaryCards?.todayWaterMl || 0) / 1000).toFixed(1)} L`,
      subtext: `Goal: ${(summaryCards?.waterGoalMl || 2500) / 1000} L`,
      icon: Droplets,
      color: 'bg-sky-50 text-sky-600',
      badge: `${Math.round(((summaryCards?.todayWaterMl || 0) / 2500) * 100)}%`,
      badgeColor: 'bg-sky-100 text-sky-800',
      path: '/dashboard/timeline',
    },
    {
      id: 'insulin',
      title: 'Insulin Taken',
      value: `${summaryCards?.totalInsulinUnits || 0} Units`,
      subtext: 'Daily total dosage',
      icon: Syringe,
      color: 'bg-teal-50 text-teal-600',
      badge: 'Active',
      badgeColor: 'bg-teal-100 text-teal-800',
      path: '/dashboard/insulin',
    },
    {
      id: 'calories',
      title: 'Calories Consumed',
      value: `${summaryCards?.totalCaloriesConsumed || 0} kcal`,
      subtext: 'Total logged meals today',
      icon: Utensils,
      color: 'bg-amber-50 text-amber-600',
      badge: 'Diet Log',
      badgeColor: 'bg-amber-100 text-amber-800',
      path: '/dashboard/diet',
    },
    {
      id: 'exercise',
      title: 'Exercise & Activity',
      value: `${summaryCards?.totalExerciseMins || 0} Mins`,
      subtext: `${summaryCards?.totalCaloriesBurned || 0} kcal burned`,
      icon: Zap,
      color: 'bg-orange-50 text-orange-600',
      badge: `${summaryCards?.totalSteps || 0} steps`,
      badgeColor: 'bg-orange-100 text-orange-800',
      path: '/dashboard/timeline',
    },
    {
      id: 'weight',
      title: 'Current Weight',
      value: summaryCards?.currentWeightKg ? `${summaryCards.currentWeightKg} kg` : 'No weight logged',
      subtext: 'Body weight measurement',
      icon: Scale,
      color: 'bg-indigo-50 text-indigo-600',
      badge: 'Tracked',
      badgeColor: 'bg-indigo-100 text-indigo-800',
      path: '/dashboard/timeline',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((c) => {
        const Icon = c.icon;
        return (
          <div
            key={c.id}
            onClick={() => c.path && navigate(c.path)}
            className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm hover:shadow-md transition-all flex flex-col justify-between cursor-pointer group hover:border-blue-200"
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`p-2.5 rounded-2xl ${c.color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${c.badgeColor}`}>
                {c.badge}
              </span>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{c.title}</p>
              <h3 className="text-xl font-extrabold text-slate-900 mt-1 tracking-tight">{c.value}</h3>
              <p className="text-[11px] text-slate-500 mt-1 font-medium">{c.subtext}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default SummaryCardsGrid;
