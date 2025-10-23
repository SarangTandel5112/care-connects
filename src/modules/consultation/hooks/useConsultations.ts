/**
 * Consultation Hooks
 * React Query hooks for consultation operations
 * Provides data fetching, mutations, and caching for consultations
 */

import { useQueryClient } from '@tanstack/react-query';
import { useApiGet, useApiPost } from '@/hooks/api';
import {
  Consultation,
  CreateConsultation,
  UpdateConsultation,
  ConsultationFilters,
  ConsultationDocument,
  CreateConsultationDocument,
  UpdateConsultationDocument,
  ConsultationListDto,
} from '../types/consultation.types';
import { Patient } from '@/modules/patient/types/patient.types';

// ============================================
// QUERY KEYS
// ============================================

export const getConsultationQueryKey = (id: string) => ['consultations', id];
export const getConsultationsQueryKey = (filters?: ConsultationFilters) =>
  filters ? ['consultations', 'list', JSON.stringify(filters)] : ['consultations', 'list'];

export const getPatientQueryKey = (id: string) => ['patients', id];
export const getDoctorsQueryKey = () => ['doctors', 'list'];
export const getConsultationDocumentsQueryKey = (consultationId: string) => [
  'consultations',
  consultationId,
  'documents',
];
export const getConsultationDocumentQueryKey = (consultationId: string, documentId: string) => [
  'consultations',
  consultationId,
  'documents',
  documentId,
];

// ============================================
// CONSULTATION HOOKS
// ============================================

/**
 * Hook to fetch all consultations with optional filters
 * @param filters - Optional filters (patientId, doctorId, date range)
 * @returns React Query result with consultations array
 */
export const useConsultations = (filters?: ConsultationFilters) => {
  // Compute endpoint BEFORE calling hooks (to avoid conditional hook calls)
  let endpoint: string;

  // If patientId is provided, use the /consultations/patient/:id endpoint
  if (filters?.patientId) {
    endpoint = `consultations/patient/${filters.patientId}`;
  } else {
    // Otherwise, use query parameters for other filters
    const queryParams = new URLSearchParams();

    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          if (value instanceof Date) {
            queryParams.append(key, value.toISOString().split('T')[0]); // YYYY-MM-DD
          } else {
            queryParams.append(key, String(value));
          }
        }
      });
    }

    const queryString = queryParams.toString();
    endpoint = queryString ? `consultations?${queryString}` : 'consultations';
  }

  // Call hook unconditionally (required by Rules of Hooks)
  return useApiGet<Consultation[]>(getConsultationsQueryKey(filters), endpoint, {
    staleTime: 0, // Always fetch fresh data
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};

/**
 * Hook to fetch consultations list with simplified DTO for table display
 * @param filters - Optional filters (patientId, doctorId, fromDate, toDate)
 * @returns React Query result with ConsultationListDto array
 */
export const useConsultationsList = (filters?: {
  patientId?: string;
  doctorId?: string;
  fromDate?: string;
  toDate?: string;
}) => {
  // Build query parameters
  const queryParams = new URLSearchParams();

  if (filters) {
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, String(value));
      }
    });
  }

  const queryString = queryParams.toString();
  const endpoint = queryString ? `consultations?${queryString}` : 'consultations';

  // Use a different query key for the list view to avoid cache conflicts
  // Serialize filters to string to satisfy React Query's string[] requirement
  const queryKey = filters
    ? ['consultations', 'list-view', JSON.stringify(filters)]
    : ['consultations', 'list-view'];

  return useApiGet<ConsultationListDto[]>(queryKey, endpoint, {
    staleTime: 0, // Always fetch fresh data
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};

/**
 * Hook to fetch a single consultation by ID
 * @param id - Consultation ID
 * @returns React Query result with consultation data
 */
export const useConsultation = (id: string) => {
  return useApiGet<Consultation>(getConsultationQueryKey(id), `consultations/${id}`, {
    enabled: !!id,
    staleTime: 0, // Always fetch fresh data
    gcTime: 10 * 60 * 1000,
  });
};

// ============================================
// MUTATION HOOKS
// ============================================

/**
 * Hook to create a new consultation
 * Supports nested creation of:
 * - Clinical examinations
 * - Procedures
 * - Prescriptions
 * - Billing
 * - Payments
 */
export const useCreateConsultation = () => {
  const queryClient = useQueryClient();

  return useApiPost<Consultation, CreateConsultation>('consultations', 'POST', {
    successMessage: 'Consultation created successfully!',
    onSuccess: () => {
      // Invalidate consultations list to refresh the data
      queryClient.invalidateQueries({ queryKey: ['consultations'] });
    },
  });
};

/**
 * Hook to update an existing consultation
 * Can update main consultation fields and nested entities
 */
export const useUpdateConsultation = () => {
  const queryClient = useQueryClient();

  return useApiPost<Consultation, { data: UpdateConsultation; id: string }>(
    'consultations',
    'PATCH',
    {
      successMessage: 'Consultation updated successfully!',
      onSuccess: (data, variables) => {
        // Update the cache with the new data instead of invalidating
        queryClient.setQueryData(getConsultationQueryKey(variables.id), data);
        // Still invalidate the consultations list to refresh the list view
        queryClient.invalidateQueries({ queryKey: ['consultations'] });
      },
      constructUrl: (variables) => `consultations/${variables.id}`,
    }
  );
};

/**
 * Hook to delete a consultation
 * Will also delete all related entities (cascade)
 */
export const useDeleteConsultation = () => {
  const queryClient = useQueryClient();

  return useApiPost<void, string>('consultations', 'DELETE', {
    successMessage: 'Consultation deleted successfully!',
    onSuccess: () => {
      // Invalidate consultations list to refresh the data
      queryClient.invalidateQueries({ queryKey: ['consultations'] });
    },
    constructUrl: (id) => `consultations/${id}`,
  });
};

/**
 * Hook to add a payment to a consultation
 * Automatically recalculates pending amount and payment status
 */
export const useAddPayment = () => {
  const queryClient = useQueryClient();

  return useApiPost<
    Consultation,
    {
      consultationId: string;
      data: {
        amountPaid: number;
        modeOfPayment: string;
        paymentReference?: string;
        notes?: string;
      };
    }
  >('consultations', 'POST', {
    successMessage: 'Payment added successfully!',
    onSuccess: (_, variables) => {
      // Invalidate specific consultation and consultations list to refresh data
      queryClient.invalidateQueries({
        queryKey: getConsultationQueryKey(variables.consultationId),
      });
      queryClient.invalidateQueries({ queryKey: ['consultations'] });
      queryClient.invalidateQueries({ queryKey: ['patients'] }); // Also refresh patient data
    },
    constructUrl: (variables) => `consultations/${variables.consultationId}/payments`,
  });
};

// ============================================
// RELATED ENTITY HOOKS
// ============================================

/**
 * Hook to fetch a patient by ID for pre-filling consultation form
 * @param id - Patient ID
 * @returns React Query result with patient data
 */
export const usePatient = (id: string) => {
  return useApiGet<Patient>(getPatientQueryKey(id), `patients/${id}`, {
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};

// ============================================
// CONSULTATION DOCUMENT HOOKS
// ============================================

/**
 * Hook to fetch all documents for a consultation
 * @param consultationId - Consultation ID
 * @returns React Query result with documents array
 */
export const useConsultationDocuments = (consultationId: string) => {
  return useApiGet<ConsultationDocument[]>(
    getConsultationDocumentsQueryKey(consultationId),
    `consultations/${consultationId}/documents`,
    {
      enabled: !!consultationId,
      staleTime: 5 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
    }
  );
};

/**
 * Hook to fetch a single document by ID
 * @param consultationId - Consultation ID
 * @param documentId - Document ID
 * @returns React Query result with document data
 */
export const useConsultationDocument = (consultationId: string, documentId: string) => {
  return useApiGet<ConsultationDocument>(
    getConsultationDocumentQueryKey(consultationId, documentId),
    `consultations/${consultationId}/documents/${documentId}`,
    {
      enabled: !!consultationId && !!documentId,
      staleTime: 5 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
    }
  );
};

/**
 * Hook to create a new consultation document
 * Automatically invalidates document queries
 */
export const useCreateConsultationDocument = () => {
  const queryClient = useQueryClient();

  return useApiPost<
    ConsultationDocument,
    { consultationId: string; data: CreateConsultationDocument }
  >('consultations', 'POST', {
    successMessage: 'Document uploaded successfully!',
    onSuccess: (_, variables) => {
      // Invalidate documents list and consultation query
      queryClient.invalidateQueries({
        queryKey: getConsultationDocumentsQueryKey(variables.consultationId),
      });
      queryClient.invalidateQueries({
        queryKey: getConsultationQueryKey(variables.consultationId),
      });
    },
    constructUrl: (variables) => `consultations/${variables.consultationId}/documents`,
  });
};

/**
 * Hook to update a consultation document
 * Can update metadata like category, type, description
 */
export const useUpdateConsultationDocument = () => {
  const queryClient = useQueryClient();

  return useApiPost<
    ConsultationDocument,
    { consultationId: string; documentId: string; data: UpdateConsultationDocument }
  >('consultations', 'PATCH', {
    successMessage: 'Document updated successfully!',
    onSuccess: (_, variables) => {
      // Invalidate specific document, documents list, and consultation
      queryClient.invalidateQueries({
        queryKey: getConsultationDocumentQueryKey(variables.consultationId, variables.documentId),
      });
      queryClient.invalidateQueries({
        queryKey: getConsultationDocumentsQueryKey(variables.consultationId),
      });
      queryClient.invalidateQueries({
        queryKey: getConsultationQueryKey(variables.consultationId),
      });
    },
    constructUrl: (variables) =>
      `consultations/${variables.consultationId}/documents/${variables.documentId}`,
  });
};

/**
 * Hook to delete a consultation document (soft delete)
 * Will remove the document from the list
 */
export const useDeleteConsultationDocument = () => {
  const queryClient = useQueryClient();

  return useApiPost<void, { consultationId: string; documentId: string }>(
    'consultations',
    'DELETE',
    {
      successMessage: 'Document deleted successfully!',
      onSuccess: (_, variables) => {
        // Invalidate documents list and consultation query
        queryClient.invalidateQueries({
          queryKey: getConsultationDocumentsQueryKey(variables.consultationId),
        });
        queryClient.invalidateQueries({
          queryKey: getConsultationQueryKey(variables.consultationId),
        });
      },
      constructUrl: (variables) =>
        `consultations/${variables.consultationId}/documents/${variables.documentId}`,
    }
  );
};
