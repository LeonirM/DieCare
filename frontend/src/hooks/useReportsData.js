import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  getDocumentsApi,
  getFoldersApi,
  uploadDocumentApi,
  updateDocumentApi,
  deleteDocumentApi,
  generateHealthReportApi,
  getReportHistoryApi,
  compareReportsApi,
} from '../services/reports.service';

export const useMedicalDocuments = (params = {}) => {
  return useQuery({
    queryKey: ['medicalDocuments', params],
    queryFn: () => getDocumentsApi(params),
    staleTime: 2 * 60 * 1000,
  });
};

export const useFolders = () => {
  return useQuery({
    queryKey: ['medicalFolders'],
    queryFn: getFoldersApi,
    staleTime: 2 * 60 * 1000,
  });
};

export const useReportHistory = () => {
  return useQuery({
    queryKey: ['healthReportHistory'],
    queryFn: getReportHistoryApi,
    staleTime: 2 * 60 * 1000,
  });
};

export const useUploadDocument = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: uploadDocumentApi,
    onSuccess: () => {
      toast.success('Medical document uploaded & logged in timeline');
      queryClient.invalidateQueries({ queryKey: ['medicalDocuments'] });
      queryClient.invalidateQueries({ queryKey: ['medicalFolders'] });
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to upload document');
    },
  });
};

export const useUpdateDocument = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateDocumentApi,
    onSuccess: () => {
      toast.success('Document updated');
      queryClient.invalidateQueries({ queryKey: ['medicalDocuments'] });
      queryClient.invalidateQueries({ queryKey: ['medicalFolders'] });
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to update document');
    },
  });
};

export const useDeleteDocument = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteDocumentApi,
    onSuccess: () => {
      toast.success('Document deleted');
      queryClient.invalidateQueries({ queryKey: ['medicalDocuments'] });
      queryClient.invalidateQueries({ queryKey: ['medicalFolders'] });
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to delete document');
    },
  });
};

export const useGenerateHealthReport = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: generateHealthReportApi,
    onSuccess: () => {
      toast.success('Generated DiaCare AI Health Report');
      queryClient.invalidateQueries({ queryKey: ['healthReportHistory'] });
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to generate health report');
    },
  });
};

export const useCompareReports = () => {
  return useMutation({
    mutationFn: compareReportsApi,
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to compare reports');
    },
  });
};
