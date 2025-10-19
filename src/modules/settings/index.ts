/**
 * Settings Module Export Index
 * Central export point for the settings module
 */

// Types
export * from './types/settings.types';

// Components
export { ClinicProfileSection } from './components/ClinicProfileSection';
export { DoctorStaffSection } from './components/DoctorStaffSection';
export { ClinicTimingSection } from './components/ClinicTimingSection';
export { BillingSettingsSection } from './components/BillingSettingsSection';
export { ConsultationSettingsSection } from './components/ConsultationSettingsSection';
export { PrescriptionSettingsSection } from './components/PrescriptionSettingsSection';
export { SettingsSidebar } from './components/SettingsSidebar';
export { SettingsLayout } from './components/SettingsLayout';

// Hooks - Clinic Settings
export {
  useClinicProfile,
  useUpdateClinicProfile,
  useClinicSettings,
  useUpdateClinicSettings,
} from './hooks/useClinicSettings';

// Hooks - Staff Management
export {
  useStaffMembers,
  useDoctors,
  useCreateStaffMember,
  useUpdateStaffMember,
  useDeleteStaffMember,
  useToggleStaffMemberStatus,
} from './hooks/useStaffManagement';

// Hooks - Clinic Timings
export {
  useClinicTimings,
  useCreateClinicTiming,
  useUpdateClinicTiming,
  useDeleteClinicTiming,
  useBulkUpdateClinicTimings,
} from './hooks/useClinicTimings';
