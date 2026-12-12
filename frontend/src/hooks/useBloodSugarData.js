import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  createBloodSugarApi,
  getBloodSugarReadingsApi,
  getBloodSugarStatisticsApi,
  getBloodSugarTrendsApi,
  updateBloodSugarApi,
  deleteBloodSugarApi,
} from '../services/bloodSugar.service';
import toast from 'react-hot-toast';

export const useBloodSugarReadings = (params) => {
  return useQuery({
    queryKey: ['bloodSugarReadings', params],
    queryFn: () => getBloodSugarReadingsApi(params),
  });
};

export const useBloodSugarStatistics = () => {
  return useQuery({
    queryKey: ['bloodSugarStatistics'],
    queryFn: getBloodSugarStatisticsApi,
  });
};

export const useBloodSugarTrends = (days = 7) => {
  return useQuery({
    queryKey: ['bloodSugarTrends', days],
    queryFn: () => getBloodSugarTrendsApi(days),
  });
};

export const useCreateBloodSugar = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createBloodSugarApi,
    onSuccess: () => {
      toast.success('Blood sugar reading recorded!');
      queryClient.invalidateQueries({ queryKey: ['bloodSugarReadings'] });
      queryClient.invalidateQueries({ queryKey: ['bloodSugarStatistics'] });
      queryClient.invalidateQueries({ queryKey: ['bloodSugarTrends'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to record blood sugar reading');
    },
  });
};

export const useUpdateBloodSugar = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateBloodSugarApi,
    onSuccess: () => {
      toast.success('Blood sugar reading updated!');
      queryClient.invalidateQueries({ queryKey: ['bloodSugarReadings'] });
      queryClient.invalidateQueries({ queryKey: ['bloodSugarStatistics'] });
      queryClient.invalidateQueries({ queryKey: ['bloodSugarTrends'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to update reading');
    },
  });
};

export const useDeleteBloodSugar = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteBloodSugarApi,
    onSuccess: () => {
      toast.success('Reading deleted successfully!');
      queryClient.invalidateQueries({ queryKey: ['bloodSugarReadings'] });
      queryClient.invalidateQueries({ queryKey: ['bloodSugarStatistics'] });
      queryClient.invalidateQueries({ queryKey: ['bloodSugarTrends'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to delete reading');
    },
  });
};
