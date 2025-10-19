/**
 * Staff Management Hooks
 * React Query hooks for staff/doctor management operations
 * Provides data fetching and mutations for clinic staff members
 */

import { useQueryClient } from '@tanstack/react-query';
import { useApiGet, useApiPost } from '@/hooks/api';
import {
  StaffMember,
  CreateStaffMemberDto,
  UpdateStaffMemberDto,
} from '../types/settings.types';

// ============================================
// QUERY KEYS
// ============================================

export const getStaffMembersQueryKey = () => ['clinic', 'staff'];
export const getDoctorsQueryKey = () => ['clinic', 'doctors'];
export const getStaffMemberQueryKey = (id: string) => ['clinic', 'staff', id];

// ============================================
// STAFF QUERY HOOKS
// ============================================

/**
 * Hook to fetch all staff members (doctors, nurses, receptionists, etc.)
 * @returns React Query result with staff members array
 */
export const useStaffMembers = () => {
  return useApiGet<StaffMember[]>(
    getStaffMembersQueryKey(),
    'clinic/staff',
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 15 * 60 * 1000, // 15 minutes
    }
  );
};

/**
 * Hook to fetch only doctors
 * @returns React Query result with doctors array
 */
export const useDoctors = () => {
  return useApiGet<StaffMember[]>(getDoctorsQueryKey(), 'clinic/doctors', {
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 15 * 60 * 1000, // 15 minutes
  });
};

// ============================================
// STAFF MUTATION HOOKS
// ============================================

/**
 * Hook to create a new staff member
 * Creates a new user account for clinic staff
 * NOTE: This will need to be implemented in the user module
 * For now, this is a placeholder that points to the user creation endpoint
 */
export const useCreateStaffMember = () => {
  const queryClient = useQueryClient();

  return useApiPost<StaffMember, CreateStaffMemberDto>('users', 'POST', {
    successMessage: 'Staff member created successfully!',
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: getStaffMembersQueryKey() });
      queryClient.invalidateQueries({ queryKey: getDoctorsQueryKey() });
    },
  });
};

/**
 * Hook to update an existing staff member
 * Updates staff member information
 */
export const useUpdateStaffMember = () => {
  const queryClient = useQueryClient();

  return useApiPost<StaffMember, { data: UpdateStaffMemberDto; id: string }>(
    'users',
    'PATCH',
    {
      successMessage: 'Staff member updated successfully!',
      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({
          queryKey: getStaffMemberQueryKey(variables.id),
        });
        queryClient.invalidateQueries({ queryKey: getStaffMembersQueryKey() });
        queryClient.invalidateQueries({ queryKey: getDoctorsQueryKey() });
      },
      constructUrl: (variables) => `users/${variables.id}`,
    }
  );
};

/**
 * Hook to delete a staff member
 * Soft deletes the staff member account
 */
export const useDeleteStaffMember = () => {
  const queryClient = useQueryClient();

  return useApiPost<void, string>('users', 'DELETE', {
    successMessage: 'Staff member deleted successfully!',
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: getStaffMembersQueryKey() });
      queryClient.invalidateQueries({ queryKey: getDoctorsQueryKey() });
    },
    constructUrl: (id) => `users/${id}`,
  });
};

/**
 * Hook to toggle staff member active status
 * Activates or deactivates a staff member
 */
export const useToggleStaffMemberStatus = () => {
  const queryClient = useQueryClient();

  return useApiPost<StaffMember, { id: string; isActive: boolean }>(
    'users',
    'PATCH',
    {
      successMessage: 'Staff member status updated successfully!',
      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({
          queryKey: getStaffMemberQueryKey(variables.id),
        });
        queryClient.invalidateQueries({ queryKey: getStaffMembersQueryKey() });
        queryClient.invalidateQueries({ queryKey: getDoctorsQueryKey() });
      },
      constructUrl: (variables) => `users/${variables.id}`,
    }
  );
};
