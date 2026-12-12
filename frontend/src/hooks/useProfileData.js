import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getProfileApi, updateProfileApi } from '../services/profile.service';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export const useProfile = () => {
  return useQuery({
    queryKey: ['profile'],
    queryFn: getProfileApi,
    staleTime: 5 * 60 * 1000,
  });
};

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  const { updateUserState } = useAuth();

  return useMutation({
    mutationFn: updateProfileApi,
    onSuccess: (response) => {
      toast.success(response.message || 'Profile updated successfully!');
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
      queryClient.invalidateQueries({ queryKey: ['healthScore'] });

      if (response.data?.user) {
        updateUserState(response.data.user);
      }
    },
    onError: (error) => {
      const msg = error.response?.data?.message || 'Failed to update profile. Please try again.';
      toast.error(msg);
    },
  });
};
