/**
 * Clinic Settings Hooks
 * React Query hooks for clinic settings operations
 * Provides data fetching and mutations for clinic profile, settings, and timings
 */

import { useQueryClient } from '@tanstack/react-query';
import { useApiGet, useApiPost } from '@/hooks/api';
import {
  ClinicProfile,
  UpdateClinicProfileDto,
  ClinicSettings,
  UpdateClinicSettingsDto,
} from '../types/settings.types';

// ============================================
// QUERY KEYS
// ============================================

export const getClinicProfileQueryKey = () => ['clinic', 'profile'];
export const getClinicSettingsQueryKey = () => ['clinic', 'settings'];

// ============================================
// CLINIC PROFILE HOOKS
// ============================================

/**
 * Hook to fetch clinic profile
 * @returns React Query result with clinic profile data
 */
export const useClinicProfile = () => {
  return useApiGet<ClinicProfile>(
    getClinicProfileQueryKey(),
    'clinic/profile',
    {
      staleTime: 10 * 60 * 1000, // 10 minutes
      gcTime: 30 * 60 * 1000, // 30 minutes
    }
  );
};

/**
 * Hook to update clinic profile
 * Updates basic clinic information like name, address, contact details
 */
export const useUpdateClinicProfile = () => {
  const queryClient = useQueryClient();

  return useApiPost<ClinicProfile, UpdateClinicProfileDto>(
    'clinic/profile',
    'PUT',
    {
      successMessage: 'Clinic profile updated successfully!',
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getClinicProfileQueryKey() });
      },
    }
  );
};

// ============================================
// CLINIC SETTINGS HOOKS
// ============================================

/**
 * Hook to fetch clinic settings
 * Includes billing, payment, consultation, and prescription settings
 * @returns React Query result with clinic settings data
 */
export const useClinicSettings = () => {
  return useApiGet<ClinicSettings>(
    getClinicSettingsQueryKey(),
    'clinic/settings',
    {
      staleTime: 10 * 60 * 1000, // 10 minutes
      gcTime: 30 * 60 * 1000, // 30 minutes
    }
  );
};

/**
 * Hook to update clinic settings
 * Updates billing, payment, consultation, and prescription settings
 */
export const useUpdateClinicSettings = () => {
  const queryClient = useQueryClient();

  return useApiPost<ClinicSettings, UpdateClinicSettingsDto>(
    'clinic/settings',
    'PUT',
    {
      successMessage: 'Clinic settings updated successfully!',
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getClinicSettingsQueryKey() });
      },
    }
  );
};
