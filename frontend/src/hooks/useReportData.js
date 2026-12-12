import { useQuery } from '@tanstack/react-query';
import { getReportDataApi, getHealthTimelineGroupedApi } from '../services/report.service';

export const useMedicalReport = (type = 'monthly') => {
  return useQuery({
    queryKey: ['medicalReport', type],
    queryFn: () => getReportDataApi(type),
  });
};

export const useGroupedTimeline = () => {
  return useQuery({
    queryKey: ['groupedTimeline'],
    queryFn: getHealthTimelineGroupedApi,
  });
};
