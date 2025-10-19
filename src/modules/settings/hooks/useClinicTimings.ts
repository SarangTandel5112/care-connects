/**
 * Clinic Timings Hooks
 * React Query hooks for clinic timing operations
 * Provides data fetching and mutations for clinic operating hours
 */

import { useQueryClient } from '@tanstack/react-query';
import { useApiGet, useApiPost } from '@/hooks/api';
import {
  ClinicTiming,
  CreateClinicTimingDto,
  UpdateClinicTimingDto,
  BulkUpdateClinicTimingsDto,
} from '../types/settings.types';

// ============================================
// QUERY KEYS
// ============================================

export const getClinicTimingsQueryKey = () => ['clinic', 'timings'];
export const getClinicTimingQueryKey = (id: string) => ['clinic', 'timings', id];

// ============================================
// CLINIC TIMING QUERY HOOKS
// ============================================

/**
 * Hook to fetch all clinic timings
 * Returns timings for all days of the week
 * @returns React Query result with clinic timings array
 */
export const useClinicTimings = () => {
  return useApiGet<ClinicTiming[]>(
    getClinicTimingsQueryKey(),
    'clinic/timings',
    {
      staleTime: 10 * 60 * 1000, // 10 minutes
      gcTime: 30 * 60 * 1000, // 30 minutes
    }
  );
};

// ============================================
// CLINIC TIMING MUTATION HOOKS
// ============================================

/**
 * Hook to create a new clinic timing
 * Creates operating hours for a specific day/session
 */
export const useCreateClinicTiming = () => {
  const queryClient = useQueryClient();

  return useApiPost<ClinicTiming, CreateClinicTimingDto>(
    'clinic/timings',
    'POST',
    {
      successMessage: 'Clinic timing created successfully!',
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getClinicTimingsQueryKey() });
      },
    }
  );
};

/**
 * Hook to update an existing clinic timing
 * Updates operating hours for a specific day/session
 */
export const useUpdateClinicTiming = () => {
  const queryClient = useQueryClient();

  return useApiPost<
    ClinicTiming,
    { data: UpdateClinicTimingDto; id: string }
  >('clinic/timings', 'PUT', {
    successMessage: 'Clinic timing updated successfully!',
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: getClinicTimingQueryKey(variables.id),
      });
      queryClient.invalidateQueries({ queryKey: getClinicTimingsQueryKey() });
    },
    constructUrl: (variables) => `clinic/timings/${variables.id}`,
  });
};

/**
 * Hook to delete a clinic timing
 * Removes operating hours for a specific day/session
 */
export const useDeleteClinicTiming = () => {
  const queryClient = useQueryClient();

  return useApiPost<void, string>('clinic/timings', 'DELETE', {
    successMessage: 'Clinic timing deleted successfully!',
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: getClinicTimingsQueryKey() });
    },
    constructUrl: (id) => `clinic/timings/${id}`,
  });
};

/**
 * Hook to bulk update all clinic timings
 * Replaces all existing timings with new schedule
 * Useful for setting up the entire week's schedule at once
 */
export const useBulkUpdateClinicTimings = () => {
  const queryClient = useQueryClient();

  return useApiPost<ClinicTiming[], BulkUpdateClinicTimingsDto>(
    'clinic/timings/bulk',
    'POST',
    {
      successMessage: 'Clinic schedule updated successfully!',
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getClinicTimingsQueryKey() });
      },
    }
  );
};
