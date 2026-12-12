import React, { useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useDashboardAnalytics } from '../hooks/useAnalyticsData';
import RiskAnalysisCard from '../components/analytics/RiskAnalysisCard';
import GlucoseAnalyticsGrid from '../components/analytics/GlucoseAnalyticsGrid';
import AchievementsGrid from '../components/analytics/AchievementsGrid';
import Chart from 'react-apexcharts';
import { TrendingUp, Activity, Award, ShieldAlert, Calendar } from 'lucide-react';

const AnalyticsPage = () => {
  const [period, setPeriod] = useState(30);
  const { data: analyticsData, isLoading } = useDashboardAnalytics(period);

  const analytics = analyticsData?.data || {};
  const glucose = analytics.glucose || {};
  const riskAnalysis = analytics.riskAnalysis || {};
  const achievements = analytics.achievements || [];

  // ApexChart Options
  const glucoseTrendOptions = {
    chart: { type: 'area', height: 280, toolbar: { show: false } },
    colors: ['#2563EB'],
    stroke: { curve: 'smooth', width: 3 },
    fill: { type: 'gradient', gradient: { opacityFrom: 0.4, opacityTo: 0.05 } },
    xaxis: { categories: (glucose.sugarLogs || []).map((l) => l.date || 'Log') },
  };

  const glucoseSeries = [
    {
      name: 'Glucose Value',
      data: (glucose.sugarLogs || []).map((l) => l.readingValue || 110),
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8 animate-fadeIn">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
              <TrendingUp className="w-7 h-7 text-blue-600" />
              Health Analytics & Intelligence
            </h1>
            <p className="text-slate-500 text-xs sm:text-sm mt-1">
              Multi-dimensional glycemic trend analysis, time-in-range metrics & risk analysis.
            </p>
          </div>

          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            {[7, 30, 90, 180, 365].map((d) => (
              <button
                key={d}
                onClick={() => setPeriod(d)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                  period === d ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {d === 365 ? '1 Year' : `${d} Days`}
              </button>
            ))}
          </div>
        </div>

        {/* 1. Risk Analysis Banner Card */}
        <RiskAnalysisCard riskAnalysis={riskAnalysis} />

        {/* 2. Glucose Analytics Grid (TIR, Median, StdDev) */}
        <GlucoseAnalyticsGrid glucose={glucose} />

        {/* 3. Glucose Trajectory Chart */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">Glucose Trajectory ({period} Days)</h3>
          </div>
          <Chart options={glucoseTrendOptions} series={glucoseSeries} type="area" height={280} />
        </div>

        {/* 4. Achievements & Badges Grid */}
        <AchievementsGrid achievements={achievements} />
      </div>
    </DashboardLayout>
  );
};

export default AnalyticsPage;
