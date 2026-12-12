import React, { useState } from 'react';
import toast from 'react-hot-toast';
import DashboardLayout from '../layouts/DashboardLayout';
import { 
  useInsulinSchedules, 
  useInsulinHistory, 
  useDeleteInsulin, 
  useUpdateInsulin
} from '../hooks/useInsulinData';
import InjectionSiteTracker from '../components/widgets/InjectionSiteTracker';
import AddInsulinModal from '../components/modals/AddInsulinModal';
import LogInsulinDoseModal from '../components/modals/LogInsulinDoseModal';
import InsulinDayHistoryModal from '../components/modals/InsulinDayHistoryModal';
import DeleteConfirmModal from '../components/modals/DeleteConfirmModal';

import InsulinTodaySummaryWidget from '../features/insulin/InsulinTodaySummaryWidget';
import InsulinScheduleCalendarView from '../features/insulin/InsulinScheduleCalendarView';

import { 
  Syringe, 
  Plus, 
  CheckCircle2, 
  XCircle, 
  Edit3, 
  Trash2, 
  Calendar,
  Clock,
  Activity,
  Power
} from 'lucide-react';

const InsulinPage = () => {
  const [statusFilter, setStatusFilter] = useState('All');
  
  // Modal states
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [selectedScheduleForEdit, setSelectedScheduleForEdit] = useState(null);

  const [isLogDoseModalOpen, setIsLogDoseModalOpen] = useState(false);
  const [selectedDoseTarget, setSelectedDoseTarget] = useState(null);

  const [isDayHistoryModalOpen, setIsDayHistoryModalOpen] = useState(false);
  const [selectedDayHistoryData, setSelectedDayHistoryData] = useState(null);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedDeleteId, setSelectedDeleteId] = useState(null);

  // React Query Hooks
  const { data: schedulesData, isLoading: schedulesLoading } = useInsulinSchedules(statusFilter);
  const { data: historyData, isLoading: historyLoading } = useInsulinHistory();

  const deleteMutation = useDeleteInsulin();
  const updateMutation = useUpdateInsulin();

  const schedules = schedulesData?.data?.insulinSchedules || [];
  const history = historyData?.data || {};
  const logs = history.logs || [];

  const handleOpenCreateSchedule = () => {
    setSelectedScheduleForEdit(null);
    setIsScheduleModalOpen(true);
  };

  const handleOpenEditSchedule = (schedule) => {
    setSelectedScheduleForEdit(schedule);
    setIsScheduleModalOpen(true);
  };

  const handleToggleScheduleStatus = async (schedule) => {
    const nextStatus = schedule.status === 'Active' ? 'Inactive' : 'Active';
    await updateMutation.mutateAsync({ id: schedule._id, status: nextStatus });
  };

  const handleConfirmDeleteSchedule = async () => {
    if (!selectedDeleteId) return;
    await deleteMutation.mutateAsync(selectedDeleteId);
    setIsDeleteModalOpen(false);
    setSelectedDeleteId(null);
  };

  const handleOpenLogDose = (targetItem) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const targetDate = targetItem?.dateString || targetItem?.date || todayStr;
    if (targetDate > todayStr) {
      toast.error('Cannot mark insulin dose for future dates');
      return;
    }
    setSelectedDoseTarget(targetItem);
    setIsLogDoseModalOpen(true);
  };

  const handleOpenDayHistory = (dayData) => {
    setSelectedDayHistoryData(dayData);
    setIsDayHistoryModalOpen(true);
  };

  return (
    <DashboardLayout>
      <div className="space-y-8 animate-fadeIn">
        {/* 1. Top Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
              <Syringe className="w-7 h-7 text-cyan-600" />
              Insulin Management & Schedule
            </h1>
            <p className="text-slate-500 text-xs sm:text-sm mt-1">
              Configure daily repeating schedules, automated calendar status & injection site tracking.
            </p>
          </div>

          <button
            onClick={handleOpenCreateSchedule}
            className="px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-xs shadow-md shadow-cyan-500/20 flex items-center gap-2 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Create Insulin Schedule</span>
          </button>
        </div>

        {/* 2. Today's Schedule Overview Widget */}
        <InsulinTodaySummaryWidget
          schedules={schedules}
          logs={logs}
          onSelectDoseForLog={handleOpenLogDose}
          onCreateSchedule={handleOpenCreateSchedule}
        />

        {/* 3. Injection Site Rotation Tracker Widget */}
        <InjectionSiteTracker
          lastSite={history.lastSite || 'Abdomen'}
          recommendedSite={history.recommendedSite || 'Left Thigh'}
        />

        {/* 4. Monthly Calendar View */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-cyan-600" />
              Monthly Insulin Schedule & Logs
            </h2>
            <span className="text-xs font-semibold text-slate-500">
              Click any schedule item to log dose or click date for history
            </span>
          </div>

          <InsulinScheduleCalendarView
            schedules={schedules}
            logs={logs}
            onSelectDoseForLog={handleOpenLogDose}
            onSelectDayForHistory={handleOpenDayHistory}
            onCreateSchedule={handleOpenCreateSchedule}
          />
        </div>

        {/* 5. Configured Schedules Management Cards */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-4">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Configured Schedules</h3>
              <p className="text-xs text-slate-500">Daily repeating insulin dosage parameters created once</p>
            </div>

            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
              {['All', 'Active', 'Inactive'].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    statusFilter === st ? 'bg-white text-cyan-700 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {schedulesLoading ? (
            <div className="py-12 text-center text-slate-400 text-xs animate-pulse">Loading insulin schedules...</div>
          ) : schedules.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs font-medium">
              No insulin schedules configured yet. Click "Create Insulin Schedule" above to add one.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
              {schedules.map((ins) => (
                <div
                  key={ins._id}
                  className={`rounded-2xl p-5 border transition-all flex flex-col justify-between ${
                    ins.status === 'Active'
                      ? 'bg-white border-slate-200/80 shadow-xs hover:shadow-md'
                      : 'bg-slate-50/70 border-slate-200/60 opacity-60'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-cyan-50 text-cyan-700 text-[10px] font-extrabold uppercase">
                        {ins.mealTiming || 'Before Meal'}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          ins.status === 'Active'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {ins.status}
                      </span>
                    </div>

                    <h3 className="text-base font-extrabold text-slate-900">{ins.insulinName}</h3>
                    <p className="text-xs font-semibold text-cyan-600 mt-0.5">
                      {ins.doseUnits} Units ({ins.type || 'Rapid Acting'})
                    </p>

                    <div className="mt-3 space-y-1 text-xs text-slate-600">
                      <p><span className="font-semibold text-slate-700">Scheduled Time:</span> {ins.injectionTime}</p>
                      <p><span className="font-semibold text-slate-700">Default Site:</span> {ins.injectionSite}</p>
                      {ins.doctorNotes && <p><span className="font-semibold text-slate-700">Notes:</span> {ins.doctorNotes}</p>}
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                    <button
                      onClick={() => handleToggleScheduleStatus(ins)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
                        ins.status === 'Active'
                          ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                      }`}
                    >
                      <Power className="w-3.5 h-3.5" />
                      {ins.status === 'Active' ? 'Set Inactive' : 'Set Active'}
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenEditSchedule(ins)}
                        title="Edit schedule"
                        className="p-1.5 text-slate-400 hover:text-cyan-600 rounded-lg hover:bg-cyan-50"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => { setSelectedDeleteId(ins._id); setIsDeleteModalOpen(true); }}
                        title="Delete schedule"
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Schedule Creation / Edit Modal */}
      <AddInsulinModal
        isOpen={isScheduleModalOpen}
        onClose={() => setIsScheduleModalOpen(false)}
        initialData={selectedScheduleForEdit}
      />

      {/* Daily Dose Logging Modal */}
      <LogInsulinDoseModal
        isOpen={isLogDoseModalOpen}
        onClose={() => setIsLogDoseModalOpen(false)}
        targetItem={selectedDoseTarget}
      />

      {/* Calendar Day History Detail Modal */}
      <InsulinDayHistoryModal
        isOpen={isDayHistoryModalOpen}
        onClose={() => setIsDayHistoryModalOpen(false)}
        dayData={selectedDayHistoryData}
        onLogDose={handleOpenLogDose}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDeleteSchedule}
        isDeleting={deleteMutation.isPending}
      />
    </DashboardLayout>
  );
};

export default InsulinPage;
