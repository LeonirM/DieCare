import { useQuery } from '@tanstack/react-query';
import { getDashboardAnalyticsApi } from '../services/analytics.service';

export const useDashboardAnalytics = (period = 30) => {
  return useQuery({
    queryKey: ['dashboardAnalytics', period],
    queryFn: () => getDashboardAnalyticsApi(period),
  });
};
