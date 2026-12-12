import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  createInsulinApi,
  getInsulinSchedulesApi,
  updateInsulinApi,
  deleteInsulinApi,
  logInsulinDoseApi,
  getInsulinHistoryApi,
} from '../services/insulin.service';
import toast from 'react-hot-toast';

export const useInsulinSchedules = (status) => {
  return useQuery({
    queryKey: ['insulinSchedules', status],
    queryFn: () => getInsulinSchedulesApi(status),
  });
};

export const useInsulinHistory = () => {
  return useQuery({
    queryKey: ['insulinHistory'],
    queryFn: getInsulinHistoryApi,
  });
};

export const useCreateInsulin = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createInsulinApi,
    onSuccess: () => {
      toast.success('Insulin schedule added!');
      queryClient.invalidateQueries({ queryKey: ['insulinSchedules'] });
      queryClient.invalidateQueries({ queryKey: ['insulinHistory'] });
      queryClient.invalidateQueries({ queryKey: ['healthTimeline'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to add insulin schedule'),
  });
};

export const useUpdateInsulin = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateInsulinApi,
    onSuccess: () => {
      toast.success('Insulin schedule updated!');
      queryClient.invalidateQueries({ queryKey: ['insulinSchedules'] });
      queryClient.invalidateQueries({ queryKey: ['insulinHistory'] });
      queryClient.invalidateQueries({ queryKey: ['healthTimeline'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to update insulin schedule'),
  });
};

export const useDeleteInsulin = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteInsulinApi,
    onSuccess: () => {
      toast.success('Insulin schedule deleted!');
      queryClient.invalidateQueries({ queryKey: ['insulinSchedules'] });
      queryClient.invalidateQueries({ queryKey: ['insulinHistory'] });
      queryClient.invalidateQueries({ queryKey: ['healthTimeline'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to delete insulin schedule'),
  });
};

export const useLogInsulinDose = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: logInsulinDoseApi,
    onSuccess: (data, variables) => {
      const actionLabel = variables.status || 'logged';
      toast.success(`Insulin dose marked as ${actionLabel}!`);
      queryClient.invalidateQueries({ queryKey: ['insulinSchedules'] });
      queryClient.invalidateQueries({ queryKey: ['insulinHistory'] });
      queryClient.invalidateQueries({ queryKey: ['healthTimeline'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to log dose'),
  });
};
