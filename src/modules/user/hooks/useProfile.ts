import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Axios from '@/setup/axios';
import { message } from 'antd';
import { User, UpdateProfile } from '../types/user.types';

// Get current user profile
export const useUserProfile = () => {
  return useQuery<User>({
    queryKey: ['user', 'profile'],
    queryFn: async () => {
      const response = await Axios.get('/users/profile');
      // Extract actual user data from wrapped response
      return response.data.data;
    },
  });
};

// Update user profile
export const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: UpdateProfile) => {
      const response = await Axios.put('/users/profile', data);
      // Extract actual user data from wrapped response
      return response.data.data;
    },
    onSuccess: () => {
      // Invalidate and refetch profile
      queryClient.invalidateQueries({ queryKey: ['user', 'profile'] });
      message.success('Profile updated successfully!');
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message || 'Failed to update profile. Please try again.';
      message.error(errorMessage);
    },
  });
};
