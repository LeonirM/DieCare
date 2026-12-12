import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getDashboardSummaryApi,
  getBloodSugarSummaryApi,
  searchAllLogsApi,
  logBloodSugarApi,
  logWaterApi,
  logWeightApi,
  logMealApi,
  logExerciseApi,
  logMedicationApi,
  logInsulinApi,
} from '../services/dashboard.service';
import toast from 'react-hot-toast';

export const useDashboardSummary = () => {
  return useQuery({
    queryKey: ['dashboardSummary'],
    queryFn: getDashboardSummaryApi,
    refetchInterval: 60000, // Auto refresh every 60s
  });
};

export const useBloodSugarSummary = (days = 7) => {
  return useQuery({
    queryKey: ['bloodSugarSummary', days],
    queryFn: () => getBloodSugarSummaryApi(days),
  });
};

export const useGlobalSearch = (query) => {
  return useQuery({
    queryKey: ['globalSearch', query],
    queryFn: () => searchAllLogsApi(query),
    enabled: !!query && query.trim().length > 0,
  });
};

// Log Mutations
export const useLogBloodSugar = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: logBloodSugarApi,
    onSuccess: (data) => {
      toast.success('Blood sugar logged successfully!');
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
      queryClient.invalidateQueries({ queryKey: ['bloodSugarSummary'] });
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to log blood sugar');
    },
  });
};

export const useLogWater = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: logWaterApi,
    onSuccess: () => {
      toast.success('Water intake logged!');
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to log water');
    },
  });
};

export const useLogWeight = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: logWeightApi,
    onSuccess: () => {
      toast.success('Weight logged successfully!');
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to log weight');
    },
  });
};

export const useLogMeal = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: logMealApi,
    onSuccess: () => {
      toast.success('Meal entry logged!');
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to log meal');
    },
  });
};

export const useLogExercise = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: logExerciseApi,
    onSuccess: () => {
      toast.success('Exercise session logged!');
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to log exercise');
    },
  });
};

export const useLogMedication = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: logMedicationApi,
    onSuccess: () => {
      toast.success('Medication logged!');
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to log medication');
    },
  });
};

export const useLogInsulin = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: logInsulinApi,
    onSuccess: () => {
      toast.success('Insulin dosage logged!');
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to log insulin');
    },
  });
};
