/**
 * Consultation Form
 * Main form component for creating and editing consultations
 * Features:
 * - Patient and appointment selection
 * - Clinical examinations (complaints, advice, examination, tooth chart)
 * - Procedures with auto-cost calculation
 * - Prescriptions
 * - Billing with auto-calculations
 * - Real-time form updates with debouncing
 */

import React, { useMemo, useCallback, useRef, useEffect, useState } from 'react';
import { Formik, Form, FormikProps } from 'formik';
import { Button } from '@/components/ui';
import { Tabs, message, Modal, Progress } from 'antd';
import { LeftOutlined, RightOutlined } from '@ant-design/icons';
import * as Yup from 'yup';
import { CreateConsultation, ConsultationFormValues } from '../types/consultation.types';
import {
  useCreateConsultation,
  useUpdateConsultation,
  useConsultation,
} from '../hooks/useConsultations';
import { BasicInfoSection } from './BasicInfoSection';
import { ToothExaminationSection } from './ToothExaminationSection';
import { ProceduresSection } from './ProceduresSection';
import { PrescriptionsSection } from './PrescriptionsSection';
import { BillingSection } from './BillingSection';
import { DocumentsSection } from './DocumentsSection';
import { ConsultationPreview } from './ConsultationPreview';
import { PatientHeader } from './PatientHeader';
import { PendingDocumentsProvider, usePendingDocuments } from '../context/PendingDocumentsContext';
import { uploadToS3 } from '@/utils/s3Client';
import Axios from '@/setup/axios';

interface ConsultationFormProps {
  initialPatientId?: string;
  initialAppointmentId?: string;
  consultationId?: string; // For editing existing consultations
  readOnlyFields?: {
    patientId?: boolean;
    appointmentId?: boolean;
  };
  onSubmitSuccess?: () => void;
  onCancel?: () => void;
  formSubmitRef?: React.MutableRefObject<(() => Promise<void>) | null>;
  setIsSaving?: (isSaving: boolean) => void;
}

// Inner component that has access to PendingDocumentsContext
const ConsultationFormInner: React.FC<ConsultationFormProps> = ({
  initialPatientId,
  initialAppointmentId,
  consultationId: initialConsultationId,
  // readOnlyFields = {},
  onSubmitSuccess,
  onCancel,
  formSubmitRef,
  setIsSaving,
}) => {
  const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [isUploadingDocuments, setIsUploadingDocuments] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({ current: 0, total: 0 });
  const [activeTab, setActiveTab] = useState('basic-info');

  // Tab navigation logic
  const tabKeys = [
    'basic-info',
    'clinical-examination',
    'procedures',
    'prescriptions',
    'documents',
    'billing',
    'preview',
  ];
  const currentTabIndex = tabKeys.indexOf(activeTab);
  const isFirstTab = currentTabIndex === 0;
  const isLastTab = currentTabIndex === tabKeys.length - 1;

  const handlePreviousTab = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isFirstTab) {
      const prevTabIndex = currentTabIndex - 1;
      setActiveTab(tabKeys[prevTabIndex]);
    }
  };

  const handleNextTab = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isLastTab) {
      const nextTabIndex = currentTabIndex + 1;
      setActiveTab(tabKeys[nextTabIndex]);
    }
  };

  // Get pending files from context
  const { pendingFiles, clearFiles, hasFiles } = usePendingDocuments();

  // Fetch existing consultation data if editing
  const { data: existingConsultation, isLoading: isLoadingConsultation } = useConsultation(
    initialConsultationId || ''
  );

  // API hooks
  const createConsultation = useCreateConsultation();
  const updateConsultation = useUpdateConsultation();

  // Determine if we're in edit mode
  const isEditMode = !!initialConsultationId;

  // Initial values for the form
  const initialValues = useMemo((): ConsultationFormValues => {
    // If we're editing and have existing data, use it
    if (isEditMode && existingConsultation) {
      console.log('=== INITIALIZING EDIT MODE VALUES ===');
      console.log('existingConsultation:', existingConsultation);

      // Get patientId - try patientId field first, fallback to patient.id
      const patientId = existingConsultation.patientId || existingConsultation.patient?.id || '';
      const appointmentId =
        existingConsultation.appointmentId || existingConsultation.appointment?.id || '';

      console.log('Extracted patientId:', patientId);
      console.log('Extracted appointmentId:', appointmentId);

      return {
        patientId,
        appointmentId,
        complaints: existingConsultation.complaints || '',
        advice: existingConsultation.advice || '',
        examination: existingConsultation.examination || '',
        prescriptionNotes: existingConsultation.prescriptionNotes || '',
        consultationFiles: existingConsultation.consultationFiles || [],
        scheduleNextAppointment: existingConsultation.scheduleNextAppointment || '',
        clinicalExaminations: existingConsultation.clinicalExaminations || [],
        procedures: existingConsultation.procedures || [],
        prescriptions: existingConsultation.prescriptions || [],
        billing: existingConsultation.billing || {
          consultationDate: new Date(),
          consultationFee: 0,
          otherAmount: 0,
          discount: 0,
          applyGst: false,
          procedureAmount: 0,
          subTotal: 0,
          tax: 0,
          totalAmount: 0,
        },
        payments: existingConsultation.billing?.payments || [],
      };
    }

    // Otherwise use default values for creating new consultation
    console.log('=== INITIALIZING CREATE MODE VALUES ===');
    console.log('initialPatientId:', initialPatientId);
    console.log('initialAppointmentId:', initialAppointmentId);

    return {
      patientId: initialPatientId || '',
      appointmentId: initialAppointmentId || '',
      complaints: '',
      advice: '',
      examination: '',
      prescriptionNotes: '',
      consultationFiles: [],
      scheduleNextAppointment: '',
      clinicalExaminations: [],
      procedures: [],
      prescriptions: [],
      billing: {
        consultationDate: new Date(),
        consultationFee: 0,
        otherAmount: 0,
        discount: 0,
        applyGst: false,
        // Calculated fields required by backend validation
        procedureAmount: 0,
        subTotal: 0,
        tax: 0,
        totalAmount: 0,
      },
      payments: [],
    };
  }, [initialPatientId, initialAppointmentId, isEditMode, existingConsultation]);

  // Validation schema
  const validationSchema = useMemo(
    () =>
      Yup.object({
        // In edit mode, patientId is already set, so it's optional for validation
        // In create mode, it's required
        patientId: isEditMode
          ? Yup.string().optional()
          : Yup.string().required('Patient is required'),
        appointmentId: Yup.string().optional(),
        complaints: Yup.string().optional(),
        advice: Yup.string().optional(),
        examination: Yup.string().optional(),
        prescriptionNotes: Yup.string().optional(),
        consultationFiles: Yup.array().of(Yup.string()).optional(),
        scheduleNextAppointment: Yup.string().optional(),
        clinicalExaminations: Yup.array().optional(),
        procedures: Yup.array().optional(),
        prescriptions: Yup.array().optional(),
        billing: Yup.object().optional(),
        payments: Yup.array().optional(),
      }),
    [isEditMode]
  );

  // Cleanup timeout on unmount
  useEffect(() => {
    const timeoutRef = debounceTimeoutRef.current;
    return () => {
      if (timeoutRef) {
        clearTimeout(timeoutRef);
      }
    };
  }, []);

  // Upload pending files after consultation is created (concurrent uploads)
  const uploadPendingFiles = useCallback(
    async (newConsultationId: string) => {
      if (!hasFiles || pendingFiles.length === 0 || !newConsultationId) {
        console.log('Upload skipped:', {
          hasFiles,
          filesCount: pendingFiles.length,
          newConsultationId,
        });
        return;
      }

      try {
        setIsUploadingDocuments(true);
        setUploadProgress({ current: 0, total: pendingFiles.length });

        let completedCount = 0;

        // Upload all files concurrently using Promise.allSettled
        const uploadPromises = pendingFiles.map(async (pendingFile) => {
          try {
            // Upload to S3
            const s3Result = await uploadToS3(
              pendingFile.file,
              'consultations',
              newConsultationId,
              pendingFile.documentCategory
            );

            // Save metadata to backend
            await Axios.post(`/consultations/${newConsultationId}/documents`, {
              consultationId: newConsultationId,
              fileName: s3Result.fileName,
              originalFileName: pendingFile.file.name,
              fileType: pendingFile.file.type,
              fileSize: pendingFile.file.size,
              s3Key: s3Result.s3Key,
              s3Url: s3Result.s3Url,
              documentCategory: pendingFile.documentCategory,
              documentType: pendingFile.documentType,
              description: pendingFile.description,
              isSensitive: pendingFile.isSensitive,
            });

            // Update progress
            completedCount++;
            setUploadProgress({ current: completedCount, total: pendingFiles.length });

            return { success: true, fileName: pendingFile.file.name };
          } catch (uploadError) {
            console.error('Failed to upload file:', pendingFile.file.name, uploadError);

            // Update progress even for failed uploads
            completedCount++;
            setUploadProgress({ current: completedCount, total: pendingFiles.length });

            return { success: false, fileName: pendingFile.file.name, error: uploadError };
          }
        });

        // Wait for all uploads to complete
        const results = await Promise.allSettled(uploadPromises);

        // Count successes and failures
        const uploadedCount = {
          success: results.filter((r) => r.status === 'fulfilled' && r.value.success).length,
          failed: results.filter(
            (r) => r.status === 'rejected' || (r.status === 'fulfilled' && !r.value.success)
          ).length,
        };

        if (uploadedCount.success > 0) {
          message.success(`${uploadedCount.success} document(s) uploaded successfully!`);
        }
        if (uploadedCount.failed > 0) {
          message.warning(`${uploadedCount.failed} document(s) failed to upload`);
        }

        // Clear pending files after upload
        clearFiles();
      } catch (error) {
        message.error('Failed to upload documents');
        console.error('Document upload error:', error);
      } finally {
        setIsUploadingDocuments(false);
        setUploadProgress({ current: 0, total: 0 });
      }
    },
    [hasFiles, pendingFiles, clearFiles]
  );

  // Handle form submission
  const handleSubmit = useCallback(
    async (values: ConsultationFormValues, formikHelpers: any) => {
      try {
        setIsSaving?.(true);
        console.log('=== FORM SUBMIT START ===');
        console.log('Edit mode:', isEditMode);
        console.log('Consultation ID:', initialConsultationId);
        console.log('Pending files count:', pendingFiles.length);
        console.log('Has files:', hasFiles);
        console.log('Form values:', values);
        console.log('Formik helpers:', formikHelpers);

        // Clean nested objects - keep IDs for smart update logic
        const cleanClinicalExaminations = values.clinicalExaminations?.map((exam) => ({
          ...(exam.id && { id: exam.id }), // Include ID if exists (for updates)
          toothNumber: exam.toothNumber,
          conditionType: exam.conditionType,
          description: exam.description,
        }));

        const cleanProcedures = values.procedures?.map((proc) => ({
          ...(proc.id && { id: proc.id }), // Include ID if exists (for updates)
          name: proc.name,
          quantity: proc.quantity,
          teethNumbers: proc.teethNumbers,
          note: proc.note,
          unitCost: proc.unitCost,
          discount: proc.discount,
        }));

        const cleanPrescriptions = values.prescriptions?.map((pres) => ({
          ...(pres.id && { id: pres.id }), // Include ID if exists (for updates)
          name: pres.name,
          type: pres.type,
          strength: pres.strength,
          unit: pres.unit,
          company: pres.company,
          duration: pres.duration,
          durationType: pres.durationType,
          morning: pres.morning,
          noon: pres.noon,
          evening: pres.evening,
          note: pres.note,
        }));

        const cleanBilling = values.billing
          ? {
              ...(values.billing.id && { id: values.billing.id }), // Include ID if exists (for updates)
              consultationDate: values.billing.consultationDate,
              consultationFee: values.billing.consultationFee,
              otherAmount: values.billing.otherAmount,
              discount: values.billing.discount,
              applyGst: values.billing.applyGst,
              procedureAmount: values.billing.procedureAmount,
              subTotal: values.billing.subTotal,
              tax: values.billing.tax,
              totalAmount: values.billing.totalAmount,
            }
          : undefined;

        const cleanPayments = values.payments?.map((payment) => ({
          ...(payment.id && { id: payment.id }), // Include ID if exists (for updates)
          amountPaid: payment.amountPaid,
          modeOfPayment: payment.modeOfPayment,
          paymentReference: payment.paymentReference,
          paymentStatus: payment.paymentStatus,
        }));

        // Transform form values to CreateConsultation DTO
        const consultationData: CreateConsultation = {
          patientId: values.patientId,
          appointmentId: values.appointmentId || undefined,
          complaints: values.complaints || undefined,
          advice: values.advice || undefined,
          examination: values.examination || undefined,
          prescriptionNotes: values.prescriptionNotes || undefined,
          consultationFiles: values.consultationFiles,
          scheduleNextAppointment: values.scheduleNextAppointment || undefined,
          clinicalExaminations: cleanClinicalExaminations,
          procedures: cleanProcedures,
          prescriptions: cleanPrescriptions,
          billing: cleanBilling,
          payments: cleanPayments,
        };

        console.log('Consultation data to send:', consultationData);

        let resultConsultationId: string;

        if (isEditMode && initialConsultationId) {
          // Update existing consultation
          console.log('Updating consultation with ID:', initialConsultationId);
          // Don't send id in the data - it's in the URL path
          const result = await updateConsultation.mutateAsync({
            id: initialConsultationId,
            data: consultationData,
          });
          console.log('Consultation updated successfully:', result);
          resultConsultationId = result.id;
        } else {
          // Create new consultation
          console.log('Creating new consultation...');
          const result = await createConsultation.mutateAsync(consultationData);
          console.log('Consultation created successfully:', result);
          resultConsultationId = result.id;
        }

        // Upload pending files if any (pass the consultationId directly)
        if (pendingFiles.length > 0) {
          console.log('Starting document upload for', pendingFiles.length, 'files');
          await uploadPendingFiles(resultConsultationId);
          console.log('Document upload completed');
        } else {
          console.log('No pending files to upload');
        }

        console.log('=== FORM SUBMIT SUCCESS ===');

        // Call success callback - This triggers the redirect
        onSubmitSuccess?.();
      } catch (error: any) {
        // Error handling is done by the mutation hook
        console.error(`Failed to ${isEditMode ? 'update' : 'create'} consultation:`, error);
        console.error('Error details:', error);
        console.error('Error response:', error?.response);
        console.error('Error response data:', error?.response?.data);
        console.error('Error message:', error?.response?.data?.message);
      } finally {
        setIsSaving?.(false);
      }
    },
    [
      isEditMode,
      initialConsultationId,
      createConsultation,
      updateConsultation,
      pendingFiles,
      hasFiles,
      uploadPendingFiles,
      onSubmitSuccess,
      setIsSaving,
    ]
  );

  // Tab items for Ant Design Tabs (will receive formik from within Formik context)
  const getTabItems = (formik: FormikProps<ConsultationFormValues>) => [
    {
      key: 'basic-info',
      label: 'Basic Info',
      children: (
        <div className="py-4">
          <BasicInfoSection formik={formik} />
        </div>
      ),
    },
    {
      key: 'clinical-examination',
      label: 'Clinical Examination',
      children: (
        <div className="py-4">
          <ToothExaminationSection formik={formik} />
        </div>
      ),
    },
    {
      key: 'procedures',
      label: 'Procedures',
      children: (
        <div className="py-4">
          <ProceduresSection formik={formik} />
        </div>
      ),
    },
    {
      key: 'prescriptions',
      label: 'Prescriptions',
      children: (
        <div className="py-4">
          <PrescriptionsSection formik={formik} />
        </div>
      ),
    },
    {
      key: 'documents',
      label: 'Documents',
      children: (
        <div className="py-4">
          <DocumentsSection formik={formik} consultationId={initialConsultationId} />
        </div>
      ),
    },
    {
      key: 'billing',
      label: 'Billing & Payment',
      children: (
        <div className="py-4">
          <BillingSection formik={formik} />
        </div>
      ),
    },
    {
      key: 'preview',
      label: 'Preview & Print',
      children: (
        <div className="py-4">
          <ConsultationPreview formik={formik} />
        </div>
      ),
    },
  ];

  // Show loading state while fetching existing consultation data
  if (isEditMode && isLoadingConsultation) {
    return (
      <div className="bg-white rounded-lg p-8">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading consultation data...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="">
      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
        enableReinitialize
        validateOnMount
      >
        {(formik) => {
          // Set up formSubmitRef to expose submit function to parent
          if (formSubmitRef) {
            formSubmitRef.current = formik.submitForm;
          }

          return (
            <Form className="space-y-6">
              {/* Patient and Appointment Selection Section */}
              {/* <PatientSelectionSection
                formik={formik}
                readOnly={readOnlyFields}
              /> */}

              {/* Patient Header with Save Button - Only in Edit Mode */}
              {isEditMode && existingConsultation?.patient && (
                <PatientHeader
                  patient={existingConsultation.patient}
                  onSaveConsultation={async (e?: React.MouseEvent) => {
                    // Prevent any default form submission behavior
                    if (e) {
                      e.preventDefault();
                      e.stopPropagation();
                    }

                    console.log('=== SAVE BUTTON CLICKED (Top) ===');
                    console.log('Form touched:', formik.touched);
                    console.log('Form dirty:', formik.dirty);
                    console.log('Form errors:', formik.errors);
                    console.log('Form isValid:', formik.isValid);
                    console.log('Form isSubmitting:', formik.isSubmitting);
                    console.log('Form values:', formik.values);

                    console.log('Calling formik.submitForm()...');
                    try {
                      await formik.submitForm();
                      console.log('formik.submitForm() completed');
                    } catch (error) {
                      console.error('formik.submitForm() error:', error);
                    }
                  }}
                  isSaving={
                    createConsultation.isPending ||
                    updateConsultation.isPending ||
                    isUploadingDocuments
                  }
                  buttonText={
                    isUploadingDocuments ? 'Uploading Documents...' : 'Update Consultation'
                  }
                />
              )}

              {/* Tabbed Sections */}
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <Tabs
                  activeKey={activeTab}
                  onTabClick={setActiveTab}
                  items={getTabItems(formik)}
                  type="card"
                  size="large"
                />
              </div>

              {/* Tab Navigation */}
              <div className="flex justify-between items-center py-4 border-t border-gray-200 px-2">
                <Button
                  variant="secondary"
                  onClick={onCancel}
                  disabled={
                    createConsultation.isPending ||
                    updateConsultation.isPending ||
                    isUploadingDocuments
                  }
                >
                  Cancel
                </Button>

                <div className="flex items-center gap-3">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={handlePreviousTab}
                    disabled={
                      isFirstTab ||
                      createConsultation.isPending ||
                      updateConsultation.isPending ||
                      isUploadingDocuments
                    }
                    icon={<LeftOutlined />}
                  >
                    Previous
                  </Button>

                  {isLastTab ? (
                    // Only show submit button for create mode, not edit mode
                    // Edit mode uses the save button in PatientHeader
                    !isEditMode ? (
                      <Button
                        type="submit"
                        loading={
                          createConsultation.isPending ||
                          updateConsultation.isPending ||
                          isUploadingDocuments
                        }
                        disabled={
                          createConsultation.isPending ||
                          updateConsultation.isPending ||
                          isUploadingDocuments
                        }
                        onClick={() => {
                          console.log('=== BOTTOM BUTTON CLICKED ===');
                          console.log('Form isValid:', formik.isValid);
                          console.log('Form errors:', formik.errors);
                          console.log('Form dirty:', formik.dirty);
                        }}
                      >
                        {isUploadingDocuments ? 'Uploading Documents...' : 'Save Consultation'}
                      </Button>
                    ) : null
                  ) : (
                    <Button
                      type="button"
                      onClick={handleNextTab}
                      disabled={false}
                      icon={<RightOutlined />}
                    >
                      Next
                    </Button>
                  )}
                </div>
              </div>
            </Form>
          );
        }}
      </Formik>

      {/* Upload Progress Modal */}
      <Modal
        open={isUploadingDocuments}
        closable={false}
        footer={null}
        centered
        maskClosable={false}
      >
        <div className="py-4">
          <h3 className="text-lg font-semibold mb-4">Uploading Documents</h3>
          <Progress
            percent={
              uploadProgress.total > 0
                ? Math.round((uploadProgress.current / uploadProgress.total) * 100)
                : 0
            }
            status="active"
            strokeColor={{
              '0%': '#108ee9',
              '100%': '#87d068',
            }}
          />
          <p className="text-sm text-gray-600 mt-3 text-center">
            {uploadProgress.current} of {uploadProgress.total} documents uploaded
          </p>
        </div>
      </Modal>
    </div>
  );
};

ConsultationFormInner.displayName = 'ConsultationFormInner';

// Wrapper component that provides PendingDocumentsContext
export const ConsultationForm: React.FC<ConsultationFormProps> = (props) => {
  return (
    <PendingDocumentsProvider>
      <ConsultationFormInner {...props} />
    </PendingDocumentsProvider>
  );
};

ConsultationForm.displayName = 'ConsultationForm';
