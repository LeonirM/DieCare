import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  createReminderApi,
  getRemindersApi,
  updateReminderApi,
  deleteReminderApi,
  getTimelineApi,
} from '../services/reminder.service';
import toast from 'react-hot-toast';

export const useReminders = () => {
  return useQuery({
    queryKey: ['reminders'],
    queryFn: getRemindersApi,
  });
};

export const useHealthTimeline = () => {
  return useQuery({
    queryKey: ['healthTimeline'],
    queryFn: getTimelineApi,
  });
};

export const useCreateReminder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createReminderApi,
    onSuccess: () => {
      toast.success('Reminder added!');
      queryClient.invalidateQueries({ queryKey: ['reminders'] });
      queryClient.invalidateQueries({ queryKey: ['healthTimeline'] });
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to add reminder'),
  });
};

export const useUpdateReminder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateReminderApi,
    onSuccess: () => {
      toast.success('Reminder updated!');
      queryClient.invalidateQueries({ queryKey: ['reminders'] });
      queryClient.invalidateQueries({ queryKey: ['healthTimeline'] });
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to update reminder'),
  });
};

export const useDeleteReminder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteReminderApi,
    onSuccess: () => {
      toast.success('Reminder deleted!');
      queryClient.invalidateQueries({ queryKey: ['reminders'] });
      queryClient.invalidateQueries({ queryKey: ['healthTimeline'] });
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to delete reminder'),
  });
};
