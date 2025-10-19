/**
 * Settings Module Type Definitions
 * Contains all TypeScript interfaces and types for the clinic settings module
 */

// ============ Enums ============

export enum DayOfWeek {
  MONDAY = 'Monday',
  TUESDAY = 'Tuesday',
  WEDNESDAY = 'Wednesday',
  THURSDAY = 'Thursday',
  FRIDAY = 'Friday',
  SATURDAY = 'Saturday',
  SUNDAY = 'Sunday',
}

export enum SessionType {
  MORNING = 'Morning',
  AFTERNOON = 'Afternoon',
  EVENING = 'Evening',
  FULL_DAY = 'Full Day',
}

export enum UserRole {
  DOCTOR = 'Doctor',
  NURSE = 'Nurse',
  RECEPTIONIST = 'Receptionist',
  ADMIN = 'Admin',
  STAFF = 'Staff',
}

export enum PaymentMethod {
  CASH = 'Cash',
  CARD = 'Card',
  UPI = 'UPI',
  ONLINE = 'Online',
}

export enum PaymentGateway {
  RAZORPAY = 'Razorpay',
  STRIPE = 'Stripe',
}

// ============ Clinic Profile ============

export interface ClinicProfile {
  id: string;
  name: string;
  logoUrl?: string;
  location?: string;
  city?: string;
  state?: string;
  country?: string;
  zipCode?: string;
  contactNumber?: string;
  email?: string;
  website?: string;
  facebook?: string;
  instagram?: string;
  twitter?: string;
  googleMapsLocation?: string;
  description?: string;
  additionalInfo?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface UpdateClinicProfileDto {
  name?: string;
  logoUrl?: string;
  location?: string;
  city?: string;
  state?: string;
  country?: string;
  zipCode?: string;
  contactNumber?: string;
  email?: string;
  website?: string;
  facebook?: string;
  instagram?: string;
  twitter?: string;
  googleMapsLocation?: string;
  description?: string;
  additionalInfo?: string;
}

// ============ Clinic Settings ============

export interface ClinicSettings {
  id: string;
  clinicId: string;
  // Billing & Payment
  defaultCurrency: string;
  gstPercentage: number;
  serviceChargePercentage: number;
  invoicePrefix?: string;
  paymentMethods?: string[];
  bankAccountName?: string;
  bankIfscCode?: string;
  bankAccountNumber?: string;
  paymentGateway?: string;
  // Consultation / Appointment
  consultationFees: number;
  defaultConsultationDuration: number;
  maxPatientsPerSlot: number;
  autoConfirmAppointments: boolean;
  enableReminders: boolean;
  reminderTimeBefore?: number;
  cancellationPolicy?: string;
  // Prescription & Report
  prescriptionTemplate?: string;
  digitalSignatureUrl?: string;
  prescriptionFooterNote?: string;
  showClinicLogoOnPrescription: boolean;
  showClinicHeaderOnPrescription: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface UpdateClinicSettingsDto {
  // Billing & Payment
  defaultCurrency?: string;
  gstPercentage?: number;
  serviceChargePercentage?: number;
  invoicePrefix?: string;
  paymentMethods?: string[];
  bankAccountName?: string;
  bankIfscCode?: string;
  bankAccountNumber?: string;
  paymentGateway?: string;
  // Consultation / Appointment
  consultationFees?: number;
  defaultConsultationDuration?: number;
  maxPatientsPerSlot?: number;
  autoConfirmAppointments?: boolean;
  enableReminders?: boolean;
  reminderTimeBefore?: number;
  cancellationPolicy?: string;
  // Prescription & Report
  prescriptionTemplate?: string;
  digitalSignatureUrl?: string;
  prescriptionFooterNote?: string;
  showClinicLogoOnPrescription?: boolean;
  showClinicHeaderOnPrescription?: boolean;
}

// ============ Clinic Timing ============

export interface ClinicTiming {
  id: string;
  clinicId: string;
  dayOfWeek: DayOfWeek;
  isClosed: boolean;
  sessionType?: SessionType;
  openTime?: string; // HH:mm:ss format
  closeTime?: string; // HH:mm:ss format
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateClinicTimingDto {
  clinicId?: string; // Optional, filled by backend from token
  dayOfWeek: DayOfWeek;
  isClosed?: boolean;
  sessionType?: SessionType;
  openTime?: string;
  closeTime?: string;
}

export interface UpdateClinicTimingDto {
  isClosed?: boolean;
  sessionType?: SessionType;
  openTime?: string;
  closeTime?: string;
}

export interface BulkUpdateClinicTimingsDto {
  timings: CreateClinicTimingDto[]; // clinicId removed, filled by backend
}

// ============ Staff Management ============

export interface StaffMember {
  id: string;
  email: string;
  fullName: string;
  phoneNumber?: string;
  role?: string;
  specialty?: string;
  workingDays?: string[];
  workStartTime?: string; // HH:mm:ss format
  workEndTime?: string; // HH:mm:ss format
  isActive: boolean;
  clinicId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateStaffMemberDto {
  email: string;
  password: string;
  fullName: string;
  phoneNumber?: string;
  role?: string;
  specialty?: string;
  workingDays?: string[];
  workStartTime?: string;
  workEndTime?: string;
  isActive?: boolean;
  clinicId?: string;
}

export interface UpdateStaffMemberDto {
  email?: string;
  fullName?: string;
  phoneNumber?: string;
  role?: string;
  specialty?: string;
  workingDays?: string[];
  workStartTime?: string;
  workEndTime?: string;
  isActive?: boolean;
}

// ============ Form Values ============

export interface ClinicProfileFormValues {
  name: string;
  logoUrl: string;
  location: string;
  city: string;
  state: string;
  country: string;
  zipCode: string;
  contactNumber: string;
  email: string;
  website: string;
  facebook: string;
  instagram: string;
  twitter: string;
  googleMapsLocation: string;
  description: string;
}

export interface BillingSettingsFormValues {
  defaultCurrency: string;
  gstPercentage: number;
  serviceChargePercentage: number;
  invoicePrefix: string;
  paymentMethods: string[];
  bankAccountName: string;
  bankIfscCode: string;
  bankAccountNumber: string;
  paymentGateway: string;
}

export interface ConsultationSettingsFormValues {
  consultationFees: number;
  defaultConsultationDuration: number;
  maxPatientsPerSlot: number;
  autoConfirmAppointments: boolean;
  enableReminders: boolean;
  reminderTimeBefore: number;
  cancellationPolicy: string;
}

export interface PrescriptionSettingsFormValues {
  prescriptionTemplate: string;
  digitalSignatureUrl: string;
  prescriptionFooterNote: string;
  showClinicLogoOnPrescription: boolean;
  showClinicHeaderOnPrescription: boolean;
}

export interface ClinicTimingFormValues {
  [DayOfWeek.MONDAY]: DaySchedule;
  [DayOfWeek.TUESDAY]: DaySchedule;
  [DayOfWeek.WEDNESDAY]: DaySchedule;
  [DayOfWeek.THURSDAY]: DaySchedule;
  [DayOfWeek.FRIDAY]: DaySchedule;
  [DayOfWeek.SATURDAY]: DaySchedule;
  [DayOfWeek.SUNDAY]: DaySchedule;
}

export interface DaySchedule {
  isClosed: boolean;
  sessions: TimingSession[];
}

export interface TimingSession {
  id: string; // Unique ID for React key
  sessionType: SessionType | '';
  openTime: string;
  closeTime: string;
}

// Legacy type for backward compatibility (if needed)
export interface DayTimingFormValue {
  isClosed: boolean;
  sessionType: SessionType | '';
  openTime: string;
  closeTime: string;
}

export interface StaffMemberFormValues {
  email: string;
  password?: string;
  fullName: string;
  phoneNumber: string;
  role: string;
  specialty: string;
  workingDays: string[];
  workStartTime: string;
  workEndTime: string;
  isActive: boolean;
}

// ============ Settings Navigation ============

export interface SettingsSection {
  key: string;
  label: string;
  icon: React.ReactNode;
  component: React.ComponentType;
}

export type SettingsSectionKey =
  | 'clinic-profile'
  | 'staff-management'
  | 'clinic-timing'
  | 'billing-settings'
  | 'consultation-settings'
  | 'prescription-settings';
