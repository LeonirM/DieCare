import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  saveDietQuestionnaireApi,
  getDietQuestionnaireApi,
  generateWeeklyDietApi,
  getCurrentWeekDietApi,
  getDayDietApi,
  editMealApi,
  replaceMealApi,
  completeMealApi,
  getShoppingListApi,
} from '../services/diet.service';
import toast from 'react-hot-toast';

export const useDietQuestionnaire = () => {
  return useQuery({
    queryKey: ['dietQuestionnaire'],
    queryFn: getDietQuestionnaireApi,
    staleTime: 10 * 60 * 1000,
  });
};

export const useSaveDietQuestionnaire = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveDietQuestionnaireApi,
    onSuccess: (response) => {
      toast.success(response.message || 'Preferences saved successfully!');
      queryClient.invalidateQueries({ queryKey: ['dietQuestionnaire'] });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to save questionnaire preferences.');
    },
  });
};

export const useCurrentWeekDiet = () => {
  return useQuery({
    queryKey: ['currentWeekDiet'],
    queryFn: getCurrentWeekDietApi,
    staleTime: 5 * 60 * 1000,
  });
};

export const useGenerateWeeklyDiet = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: generateWeeklyDietApi,
    onSuccess: (response) => {
      toast.success(response.message || '7-Day AI Diet Plan generated!');
      queryClient.invalidateQueries({ queryKey: ['currentWeekDiet'] });
      queryClient.invalidateQueries({ queryKey: ['shoppingList'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to generate weekly diet plan.');
    },
  });
};

export const useDayDiet = (dateStr) => {
  return useQuery({
    queryKey: ['dayDiet', dateStr],
    queryFn: () => getDayDietApi(dateStr),
    enabled: !!dateStr,
  });
};

export const useEditMeal = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: editMealApi,
    onSuccess: (response) => {
      toast.success('Meal updated successfully!');
      queryClient.invalidateQueries({ queryKey: ['currentWeekDiet'] });
      queryClient.invalidateQueries({ queryKey: ['dayDiet'] });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update meal.');
    },
  });
};

export const useReplaceMeal = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: replaceMealApi,
    onSuccess: (response) => {
      toast.success('Meal replaced with AI recommendation!');
      queryClient.invalidateQueries({ queryKey: ['currentWeekDiet'] });
      queryClient.invalidateQueries({ queryKey: ['dayDiet'] });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to replace meal.');
    },
  });
};

export const useCompleteMeal = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: completeMealApi,
    onSuccess: (response) => {
      toast.success(response.message || 'Meal status updated!');
      queryClient.invalidateQueries({ queryKey: ['currentWeekDiet'] });
      queryClient.invalidateQueries({ queryKey: ['dayDiet'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update meal status.');
    },
  });
};

export const useShoppingList = () => {
  return useQuery({
    queryKey: ['shoppingList'],
    queryFn: getShoppingListApi,
  });
};
