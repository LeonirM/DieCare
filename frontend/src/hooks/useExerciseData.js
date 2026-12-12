import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  getExerciseQuestionnaireApi,
  saveExerciseQuestionnaireApi,
  getCurrentWeekExerciseApi,
  generateExercisePlanApi,
  completeExerciseApi,
  skipExerciseApi,
  getExerciseProgressApi,
} from '../services/exercise.service';

export const useExerciseQuestionnaire = () => {
  return useQuery({
    queryKey: ['exerciseQuestionnaire'],
    queryFn: getExerciseQuestionnaireApi,
    staleTime: 5 * 60 * 1000,
  });
};

export const useCurrentWeekExercise = () => {
  return useQuery({
    queryKey: ['currentWeekExercise'],
    queryFn: getCurrentWeekExerciseApi,
    staleTime: 2 * 60 * 1000,
  });
};

export const useExerciseProgress = () => {
  return useQuery({
    queryKey: ['exerciseProgress'],
    queryFn: getExerciseProgressApi,
    staleTime: 2 * 60 * 1000,
  });
};

export const useSaveExerciseQuestionnaire = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveExerciseQuestionnaireApi,
    onSuccess: () => {
      toast.success('Exercise preferences updated');
      queryClient.invalidateQueries({ queryKey: ['exerciseQuestionnaire'] });
      queryClient.invalidateQueries({ queryKey: ['currentWeekExercise'] });
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to update preferences');
    },
  });
};

export const useGenerateExercisePlan = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: generateExercisePlanApi,
    onSuccess: () => {
      toast.success('Generated 7-day personalized exercise plan');
      queryClient.invalidateQueries({ queryKey: ['currentWeekExercise'] });
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to generate exercise plan');
    },
  });
};

export const useCompleteExercise = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: completeExerciseApi,
    onSuccess: () => {
      toast.success('Exercise marked completed');
      queryClient.invalidateQueries({ queryKey: ['currentWeekExercise'] });
      queryClient.invalidateQueries({ queryKey: ['exerciseProgress'] });
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to update exercise');
    },
  });
};

export const useSkipExercise = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: skipExerciseApi,
    onSuccess: () => {
      toast.success('Exercise marked skipped');
      queryClient.invalidateQueries({ queryKey: ['currentWeekExercise'] });
      queryClient.invalidateQueries({ queryKey: ['exerciseProgress'] });
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to skip exercise');
    },
  });
};
