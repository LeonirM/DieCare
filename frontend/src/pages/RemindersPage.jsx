import React, { useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useReminders, useHealthTimeline, useDeleteReminder } from '../hooks/useReminderData';
import TodayTimelineWidget from '../components/widgets/TodayTimelineWidget';
import AddReminderModal from '../components/modals/AddReminderModal';
import DeleteConfirmModal from '../components/modals/DeleteConfirmModal';
import { Bell, Plus, Trash2, Edit3, Clock, CheckCircle2 } from 'lucide-react';

const RemindersPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedReminder, setSelectedReminder] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedDeleteId, setSelectedDeleteId] = useState(null);

  const { data: remindersData, isLoading: remindersLoading } = useReminders();
  const { data: timelineData, isLoading: timelineLoading } = useHealthTimeline();

  const deleteMutation = useDeleteReminder();

  const reminders = remindersData?.data?.reminders || [];
  const timeline = timelineData?.data?.timeline || [];

  const handleOpenAdd = () => {
    setSelectedReminder(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (rem) => {
    setSelectedReminder(rem);
    setIsModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedDeleteId) return;
    await deleteMutation.mutateAsync(selectedDeleteId);
    setIsDeleteModalOpen(false);
  };

  return (
    <DashboardLayout>
      <div className="space-y-8 animate-fadeIn">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
              <Bell className="w-7 h-7 text-indigo-600" />
              Health Reminder System
            </h1>
            <p className="text-slate-500 text-xs sm:text-sm mt-1">
              Unified 24-hour health timeline, medication alerts, and custom recurring reminders.
            </p>
          </div>

          <button
            onClick={handleOpenAdd}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-500/20 flex items-center gap-2 transition-all"
          >
            <Plus className="w-4 h-4" /> Add Reminder
          </button>
        </div>

        {/* 24-Hour Chronological Health Timeline Widget */}
        <TodayTimelineWidget timeline={timeline} isLoading={timelineLoading} />

        {/* Active Reminders List */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-4">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Configured Reminders</h3>
              <p className="text-xs text-slate-500">Scheduled automated health notifications</p>
            </div>
          </div>

          {remindersLoading ? (
            <div className="py-12 text-center text-slate-400 text-xs animate-pulse">Loading reminders...</div>
          ) : reminders.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs font-medium">
              No custom reminders added yet. Click "Add Reminder" above.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
              {reminders.map((rem) => (
                <div
                  key={rem._id}
                  className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-2xl bg-indigo-50 text-indigo-600">
                      <Bell className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{rem.title}</h4>
                      <p className="text-xs text-slate-500">{rem.time} • {rem.frequency}</p>
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-semibold mt-1 inline-block">
                        {rem.reminderType}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEdit(rem)}
                      className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-indigo-50"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => { setSelectedDeleteId(rem._id); setIsDeleteModalOpen(true); }}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <AddReminderModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={selectedReminder}
      />

      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        isDeleting={deleteMutation.isPending}
      />
    </DashboardLayout>
  );
};

export default RemindersPage;
