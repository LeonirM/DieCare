import React, { useState, useEffect } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { Watch, RefreshCw, AlertCircle, ShieldAlert } from 'lucide-react';
import { smartwatchService } from '../services/smartwatchService';
import ConnectionCard from '../components/smartwatch/ConnectionCard';
import FitnessSummaryCards from '../components/smartwatch/FitnessSummaryCards';
import FitnessCharts from '../components/smartwatch/FitnessCharts';
import FitnessGoalsWidget from '../components/smartwatch/FitnessGoalsWidget';
import ActivityTimeline from '../components/smartwatch/ActivityTimeline';
import ActivityHistoryTable from '../components/smartwatch/ActivityHistoryTable';
import toast from 'react-hot-toast';
import { useSearchParams } from 'react-router-dom';

const SmartwatchDashboardPage = () => {
  const [searchParams] = useSearchParams();
  const [dashboardData, setDashboardData] = useState(null);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [selectedDays, setSelectedDays] = useState(7);
  const [loading, setLoading] = useState(true);

  // Check URL query parameters for OAuth status
  useEffect(() => {
    const status = searchParams.get('status');
    const message = searchParams.get('message');

    if (status === 'connected') {
      toast.success('Google Fit account connected successfully!');
    } else if (status === 'error') {
      toast.error(message ? decodeURIComponent(message) : 'Google Fit authorization failed.');
    }
  }, [searchParams]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [dash, analytics] = await Promise.all([
        smartwatchService.getDashboard(),
        smartwatchService.getAnalytics(selectedDays),
      ]);
      setDashboardData(dash);
      setAnalyticsData(analytics);
    } catch (err) {
      console.error('Failed to load smartwatch dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedDays]);

  const connection = dashboardData?.connection || { isConnected: false };

  return (
    <DashboardLayout>
      <div className="space-y-8 pb-12">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-blue-600 font-bold text-xs uppercase tracking-wider mb-1">
              <Watch className="w-4 h-4" /> Wearable & Fitness Integration
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
              Smartwatch Dashboard
            </h1>
            <p className="text-slate-500 text-xs sm:text-sm font-medium mt-1">
              Your connected fitness and activity overview synchronized directly with Google Fit.
            </p>
          </div>
        </div>

        {/* SECTION 1: Connection Status Card */}
        <ConnectionCard
          connection={connection}
          onSyncComplete={loadData}
          onDisconnectComplete={loadData}
        />

        {/* If Connected, show metrics & charts */}
        {connection.isConnected ? (
          <>
            {/* SECTION 2: Today's Summary Cards */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-slate-400 uppercase tracking-wider">
                  Today's Fitness Overview
                </h2>
              </div>
              <FitnessSummaryCards summary={dashboardData?.summary} />
            </div>

            {/* SECTION 3: Activity Trends & ApexCharts */}
            <div className="space-y-3">
              <h2 className="text-sm font-extrabold text-slate-400 uppercase tracking-wider">
                Activity & Health Trends
              </h2>
              <FitnessCharts
                analyticsData={analyticsData}
                onDaysChange={(days) => setSelectedDays(days)}
                selectedDays={selectedDays}
              />
            </div>

            {/* SECTION 4 & 5 Grid: Daily Goals & Today Timeline */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <FitnessGoalsWidget
                goals={dashboardData?.goals}
                summary={dashboardData?.summary}
                onGoalsUpdated={loadData}
              />
              <ActivityTimeline timeline={dashboardData?.timeline} />
            </div>

            {/* SECTION 6: Historical Activity Table */}
            <ActivityHistoryTable />
          </>
        ) : (
          <div className="bg-white rounded-3xl p-12 border border-slate-200 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto shadow-xs">
              <Watch className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Google Fit is not connected</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
              Connect your Google account to start syncing steps, heart-rate readings, active minutes, calories, and sleep data with DiaCare AI.
            </p>
          </div>
        )}

        {/* General Healthcare Safety Disclaimer */}
        <div className="bg-slate-100/80 rounded-2xl p-4 border border-slate-200/60 flex items-start gap-3 text-slate-600">
          <ShieldAlert className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <p className="text-xs leading-relaxed font-medium">
            <strong className="text-slate-800">Medical Disclaimer:</strong> Fitness and health data shown here is collected from your connected wearable device via Google Fit and is intended solely for general wellness and activity tracking. It should not be considered a medical diagnosis or a substitute for professional medical advice.
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default SmartwatchDashboardPage;
