import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  generateAiDietApi,
  getTodayDietApi,
  getDietHistoryApi,
  getRecommendationsApi,
} from '../services/ai.service';
import toast from 'react-hot-toast';

export const useTodayDiet = () => {
  return useQuery({
    queryKey: ['todayDiet'],
    queryFn: getTodayDietApi,
  });
};

export const useDietHistory = () => {
  return useQuery({
    queryKey: ['dietHistory'],
    queryFn: getDietHistoryApi,
  });
};

export const useRecommendations = () => {
  return useQuery({
    queryKey: ['recommendations'],
    queryFn: getRecommendationsApi,
  });
};

export const useGenerateAiDiet = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: generateAiDietApi,
    onSuccess: () => {
      toast.success('AI Diabetes Care & Diet Plan generated!');
      queryClient.invalidateQueries({ queryKey: ['todayDiet'] });
      queryClient.invalidateQueries({ queryKey: ['dietHistory'] });
      queryClient.invalidateQueries({ queryKey: ['recommendations'] });
      queryClient.invalidateQueries({ queryKey: ['healthScore'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to generate AI plan'),
  });
};
