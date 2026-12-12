import { useQuery } from '@tanstack/react-query';
import { getHealthScoreApi } from '../services/healthScore.service';

export const useHealthScore = () => {
  return useQuery({
    queryKey: ['healthScore'],
    queryFn: getHealthScoreApi,
  });
};
