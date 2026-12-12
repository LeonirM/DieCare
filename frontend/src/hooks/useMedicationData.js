import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  createMedicationApi,
  getMedicationsApi,
  updateMedicationApi,
  deleteMedicationApi,
  logMedicationAdherenceApi,
  getMedicationHistoryApi,
} from '../services/medication.service';
import toast from 'react-hot-toast';

export const useMedications = (status) => {
  return useQuery({
    queryKey: ['medications', status],
    queryFn: () => getMedicationsApi(status),
  });
};

export const useMedicationHistory = () => {
  return useQuery({
    queryKey: ['medicationHistory'],
    queryFn: getMedicationHistoryApi,
  });
};

export const useCreateMedication = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createMedicationApi,
    onSuccess: () => {
      toast.success('Medication added successfully!');
      queryClient.invalidateQueries({ queryKey: ['medications'] });
      queryClient.invalidateQueries({ queryKey: ['medicationHistory'] });
      queryClient.invalidateQueries({ queryKey: ['healthTimeline'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to add medication'),
  });
};

export const useUpdateMedication = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateMedicationApi,
    onSuccess: () => {
      toast.success('Medication updated!');
      queryClient.invalidateQueries({ queryKey: ['medications'] });
      queryClient.invalidateQueries({ queryKey: ['medicationHistory'] });
      queryClient.invalidateQueries({ queryKey: ['healthTimeline'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to update medication'),
  });
};

export const useDeleteMedication = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteMedicationApi,
    onSuccess: () => {
      toast.success('Medication deleted!');
      queryClient.invalidateQueries({ queryKey: ['medications'] });
      queryClient.invalidateQueries({ queryKey: ['medicationHistory'] });
      queryClient.invalidateQueries({ queryKey: ['healthTimeline'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to delete medication'),
  });
};

export const useLogMedicationAdherence = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: logMedicationAdherenceApi,
    onSuccess: (data, variables) => {
      const actionLabel = variables.status || 'logged';
      toast.success(`Medication marked as ${actionLabel}!`);
      queryClient.invalidateQueries({ queryKey: ['medications'] });
      queryClient.invalidateQueries({ queryKey: ['medicationHistory'] });
      queryClient.invalidateQueries({ queryKey: ['healthTimeline'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to log adherence'),
  });
};
