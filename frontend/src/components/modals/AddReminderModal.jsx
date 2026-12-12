import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCreateReminder, useUpdateReminder } from '../../hooks/useReminderData';
import { X, Bell } from 'lucide-react';

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  reminderType: z.enum(['Medicine', 'Insulin', 'Blood Sugar', 'Water', 'Exercise', 'Meals']),
  time: z.string().min(1, 'Time is required'),
  frequency: z.enum(['Daily', 'Weekly', 'Custom Days']),
  days: z.array(z.string()).optional(),
});

const AddReminderModal = ({ isOpen, onClose, initialData = null }) => {
  const createMutation = useCreateReminder();
  const updateMutation = useUpdateReminder();
  const isEditing = !!initialData;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      title: 'Blood Sugar Spot Check',
      reminderType: 'Blood Sugar',
      time: '08:00 AM',
      frequency: 'Daily',
      days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    },
  });

  useEffect(() => {
    if (initialData) {
      reset({
        title: initialData.title || '',
        reminderType: initialData.reminderType || 'Medicine',
        time: initialData.time || '08:00 AM',
        frequency: initialData.frequency || 'Daily',
        days: initialData.days || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      });
    } else {
      reset({
        title: 'Blood Sugar Spot Check',
        reminderType: 'Blood Sugar',
        time: '08:00 AM',
        frequency: 'Daily',
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      });
    }
  }, [initialData, isOpen, reset]);

  if (!isOpen) return null;

  const onSubmit = async (formData) => {
    try {
      if (isEditing) {
        await updateMutation.mutateAsync({ id: initialData._id, ...formData });
      } else {
        await createMutation.mutateAsync(formData);
      }
      reset();
      onClose();
    } catch (e) {}
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-100 animate-fadeIn my-8">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-600 text-white shadow-sm">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                {isEditing ? 'Edit Health Reminder' : 'Add Health Reminder'}
              </h3>
              <p className="text-xs text-slate-500">Configure recurring alerts and schedules</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
              Reminder Title *
            </label>
            <input
              type="text"
              placeholder="e.g. Afternoon Water Intake"
              {...register('title')}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium outline-none focus:border-indigo-500"
            />
            {errors.title && <p className="text-rose-500 text-xs mt-1">{errors.title.message}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                Category *
              </label>
              <select
                {...register('reminderType')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-white outline-none focus:border-indigo-500"
              >
                <option value="Medicine">Medicine</option>
                <option value="Insulin">Insulin</option>
                <option value="Blood Sugar">Blood Sugar</option>
                <option value="Water">Water</option>
                <option value="Exercise">Exercise</option>
                <option value="Meals">Meals</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                Time *
              </label>
              <input
                type="text"
                placeholder="e.g. 08:00 AM"
                {...register('time')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="pt-4 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending || updateMutation.isPending}
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-md shadow-indigo-500/20 disabled:opacity-70"
            >
              {createMutation.isPending || updateMutation.isPending ? 'Saving...' : isEditing ? 'Update Reminder' : 'Save Reminder'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddReminderModal;
