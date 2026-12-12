import React, { useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { 
  useBloodSugarReadings, 
  useBloodSugarStatistics, 
  useBloodSugarTrends, 
  useDeleteBloodSugar 
} from '../hooks/useBloodSugarData';

// Features & Charts
import BloodSugarAlerts from '../features/bloodSugar/BloodSugarAlerts';
import BloodSugarStatsGrid from '../features/bloodSugar/BloodSugarStatsGrid';
import BloodSugarInsights from '../features/bloodSugar/BloodSugarInsights';
import BloodSugarTable from '../features/bloodSugar/BloodSugarTable';
import BloodSugarCalendarView from '../features/bloodSugar/BloodSugarCalendarView';

import GlucoseDailyLineChart from '../components/charts/GlucoseDailyLineChart';
import GlucoseWeeklyBarChart from '../components/charts/GlucoseWeeklyBarChart';
import GlucoseMonthlyAreaChart from '../components/charts/GlucoseMonthlyAreaChart';
import GlucoseStatusPieChart from '../components/charts/GlucoseStatusPieChart';

// Modals
import LogGlucoseFormModal from '../components/modals/LogGlucoseFormModal';
import DeleteConfirmModal from '../components/modals/DeleteConfirmModal';

import { exportToCSV } from '../utils/csvExport';
import { Plus, Activity, Download, RefreshCw, Calendar, BarChart2 } from 'lucide-react';

const BloodSugarPage = () => {
  // Table filters & pagination state
  const [filters, setFilters] = useState({ page: 1, limit: 10 });
  const [trendDays, setTrendDays] = useState(90);
  const [activeTab, setActiveTab] = useState('calendar'); // 'calendar' | 'charts'

  // Modal states
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [selectedReadingForEdit, setSelectedReadingForEdit] = useState(null);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedReadingIdForDelete, setSelectedReadingIdForDelete] = useState(null);

  // React Query Hooks
  const { data: readingsData, isLoading: readingsLoading, refetch: refetchReadings } = useBloodSugarReadings(filters);
  const { data: statsData, isLoading: statsLoading, refetch: refetchStats } = useBloodSugarStatistics();
  const { data: trendsData, isLoading: trendsLoading, refetch: refetchTrends } = useBloodSugarTrends(trendDays);

  const deleteMutation = useDeleteBloodSugar();

  const logs = readingsData?.data?.logs || [];
  const pagination = readingsData?.data?.pagination || {};
  const stats = statsData?.data || {};
  const trends = trendsData?.data || {};

  const handleOpenCreateModal = (presetDate = null) => {
    if (typeof presetDate === 'string') {
      setSelectedReadingForEdit({ date: presetDate });
    } else {
      setSelectedReadingForEdit(null);
    }
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (log) => {
    setSelectedReadingForEdit(log);
    setIsFormModalOpen(true);
  };

  const handleOpenDeleteModal = (id) => {
    setSelectedReadingIdForDelete(id);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedReadingIdForDelete) return;
    try {
      await deleteMutation.mutateAsync(selectedReadingIdForDelete);
      setIsDeleteModalOpen(false);
      setSelectedReadingIdForDelete(null);
    } catch (err) {}
  };

  const handleExportCSV = () => {
    if (!logs.length) return;
    const formattedData = logs.map((l) => ({
      Date: l.date,
      Time: l.time,
      Reading_mgdL: l.readingValue,
      Reading_Type: l.readingType,
      Status: l.readingStatus,
      Device: l.device || '',
      Notes: l.notes || '',
    }));
    exportToCSV(`DiaCare_BloodSugar_History_${new Date().toISOString().split('T')[0]}`, formattedData);
  };

  const handleRefreshAll = () => {
    refetchReadings();
    refetchStats();
    refetchTrends();
  };

  return (
    <DashboardLayout>
      <div className="space-y-8 animate-fadeIn">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
              <Activity className="w-7 h-7 text-blue-600" />
              Blood Sugar Management System
            </h1>
            <p className="text-slate-500 text-xs sm:text-sm mt-1">
              Comprehensive glycemic tracking, automated status classification, eHbA1c estimation & trend analytics.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleRefreshAll}
              className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors shadow-2xs"
              title="Refresh Data"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            <button
              onClick={() => handleOpenCreateModal()}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 flex items-center gap-2 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Log Reading</span>
            </button>
          </div>
        </div>

        {/* 1. Critical Low / High Alerts */}
        <BloodSugarAlerts criticalAlerts={stats.criticalAlerts} />

        {/* 2. Statistics Grid (8 Metrics Cards) */}
        <BloodSugarStatsGrid statistics={stats} isLoading={statsLoading} />

        {/* View Switcher Tabs */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-2xl">
            <button
              onClick={() => setActiveTab('calendar')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === 'calendar'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Calendar Breakdown</span>
            </button>
            <button
              onClick={() => setActiveTab('charts')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === 'charts'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BarChart2 className="w-4 h-4" />
              <span>Analytics & Charts</span>
            </button>
          </div>
        </div>

        {/* 3. Calendar View */}
        {activeTab === 'calendar' && (
          <BloodSugarCalendarView
            logs={trends.logs || logs}
            onEdit={handleOpenEditModal}
            onAddLogForDate={(dateStr) => handleOpenCreateModal(dateStr)}
          />
        )}

        {/* 4. ApexCharts Grid (4 Charts) */}
        {activeTab === 'charts' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Glycemic Analytics & Charts</h2>
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                {[7, 30, 90].map((d) => (
                  <button
                    key={d}
                    onClick={() => setTrendDays(d)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                      trendDays === d ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    {d} Days
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <GlucoseDailyLineChart logs={trends.logs} />
              <GlucoseWeeklyBarChart logs={trends.logs} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <GlucoseMonthlyAreaChart logs={trends.logs} />
              <GlucoseStatusPieChart statusDistribution={trends.statusDistribution} />
            </div>
          </div>
        )}

        {/* 5. Clinical Rule Insights Card */}
        <BloodSugarInsights statistics={stats} />

        {/* 6. History Logs Table */}
        <BloodSugarTable
          logs={logs}
          pagination={pagination}
          isLoading={readingsLoading}
          filters={filters}
          setFilters={setFilters}
          onEdit={handleOpenEditModal}
          onDelete={handleOpenDeleteModal}
          onExportCSV={handleExportCSV}
        />
      </div>

      {/* Form Modal (Create / Edit) */}
      <LogGlucoseFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        initialData={selectedReadingForEdit}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        isDeleting={deleteMutation.isPending}
      />
    </DashboardLayout>
  );
};

export default BloodSugarPage;
