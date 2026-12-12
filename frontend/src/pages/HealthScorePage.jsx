import React from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useHealthScore } from '../hooks/useHealthScoreData';
import Chart from 'react-apexcharts';
import { ShieldCheck, Award, AlertCircle, CheckCircle2, TrendingUp, Sparkles } from 'lucide-react';

const HealthScorePage = () => {
  const { data: scoreData, isLoading } = useHealthScore();

  const scoreDoc = scoreData?.data?.healthScore || {};
  const history = scoreData?.data?.history || [];

  const score = scoreDoc.score ?? 82;
  const reason = scoreDoc.reason || 'Stable fasting glucose and steady hydration adherence.';
  const areasToImprove = scoreDoc.areasToImprove || ['Increase sleep to 7.5h', 'Post-meal 15m walk'];
  const breakdown = scoreDoc.breakdown || {
    bloodSugar: 85,
    meds: 92,
    insulin: 90,
    water: 85,
    exercise: 80,
    diet: 84,
    sleep: 70,
    stress: 80,
  };

  // SVG Progress Ring calculations
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  // Chart Options
  const scoreTrendOptions = {
    chart: { type: 'line', height: 250, toolbar: { show: false } },
    colors: ['#2563EB'],
    stroke: { curve: 'smooth', width: 3.5 },
    xaxis: {
      categories: history.length > 0 ? history.map((h) => h.date) : ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Today'],
      labels: { style: { colors: '#94A3B8', fontSize: '10px' } },
    },
    yaxis: { min: 50, max: 100 },
  };

  const scoreTrendSeries = [
    {
      name: 'Health Score',
      data: history.length > 0 ? history.map((h) => h.score) : [75, 78, 80, 82, 85, 84, score],
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8 animate-fadeIn">
        {/* Header */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
            <Award className="w-7 h-7 text-indigo-600" />
            Daily Health Score & Goals Engine
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm mt-1">
            Integrated 0-100 composite metabolic score calculated from glycemic range, adherence & sleep.
          </p>
        </div>

        {/* 1. Large 0-100 Score Hero Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            {/* Circular Gauge */}
            <div className="relative w-40 h-40 flex items-center justify-center shrink-0">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 160 160">
                <circle cx="80" cy="80" r={radius} className="stroke-slate-100" strokeWidth="12" fill="transparent" />
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  stroke={score >= 80 ? '#10B981' : score >= 60 ? '#F59E0B' : '#EF4444'}
                  strokeWidth="12"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  fill="transparent"
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-4xl font-black text-slate-900">{score}</span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Out of 100</span>
              </div>
            </div>

            <div>
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                {score >= 80 ? 'Optimal Metabolic Health' : score >= 60 ? 'Moderate Metabolic Health' : 'Needs Intervention'}
              </span>
              <h3 className="text-xl font-extrabold text-slate-900 mt-2">Daily Health Evaluation</h3>
              <p className="text-xs text-slate-600 leading-relaxed max-w-lg mt-1">{reason}</p>
            </div>
          </div>

          {/* Areas to Improve */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 max-w-xs w-full space-y-2">
            <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-amber-500" /> Key Areas to Improve
            </span>
            <ul className="space-y-1 text-xs text-slate-600">
              {areasToImprove.map((item, idx) => (
                <li key={idx} className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 2. Factor Breakdown Cards */}
        <div className="space-y-3">
          <h3 className="text-base font-bold text-slate-900">Score Factor Breakdown</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {Object.entries(breakdown).map(([factor, val]) => (
              <div key={factor} className="bg-white rounded-2xl p-3 border border-slate-200/80 shadow-2xs text-center">
                <span className="block text-[10px] font-bold uppercase text-slate-400 truncate">{factor}</span>
                <span className="text-lg font-black text-slate-900 mt-1 block">{val}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* 3. Trend Analytics Charts */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Health Score Progression Trend</h3>
              <p className="text-xs text-slate-500">14-day historical metabolic score trajectory</p>
            </div>
          </div>

          <Chart options={scoreTrendOptions} series={scoreTrendSeries} type="line" height={250} />
        </div>
      </div>
    </DashboardLayout>
  );
};

export default HealthScorePage;
