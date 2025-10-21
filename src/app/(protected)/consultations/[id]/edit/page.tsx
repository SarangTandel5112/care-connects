'use client';

/**
 * Consultation Edit Page
 * Allows editing an existing consultation
 * Route: /consultations/[id]/edit
 */

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Skeleton, Button, Result } from 'antd';
import { useConsultation } from '@/modules/consultation/hooks/useConsultations';
import { ConsultationForm } from '@/modules/consultation/components/ConsultationForm';

export default function ConsultationEditPage() {
  const router = useRouter();
  const params = useParams();
  const consultationId = params.id as string;

  // Fetch consultation data
  const { data: consultation, isLoading, isError, error } = useConsultation(consultationId);

  // Handle back navigation
  const handleBack = () => {
    router.push(`/consultations/${consultationId}`);
  };

  // Handle successful update
  const handleSubmitSuccess = () => {
    router.push(`/consultations/${consultationId}`);
  };

  // Handle cancel
  const handleCancel = () => {
    router.push(`/consultations/${consultationId}`);
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <Skeleton.Button active size="large" />
        </div>
        <div className="bg-white rounded-lg p-8">
          <Skeleton active avatar paragraph={{ rows: 8 }} />
          <Skeleton active paragraph={{ rows: 6 }} className="mt-8" />
          <Skeleton active paragraph={{ rows: 6 }} className="mt-8" />
        </div>
      </div>
    );
  }

  // Error state
  if (isError || !consultation) {
    return (
      <div className="max-w-7xl mx-auto">
        <Result
          status="error"
          title="Failed to Load Consultation"
          subTitle={
            error instanceof Error
              ? error.message
              : 'The consultation could not be loaded. It may not exist or you may not have permission to edit it.'
          }
          extra={
            <Button type="primary" onClick={handleBack}>
              Go Back
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Consultation Form - Patient header will be shown by the form */}
      <ConsultationForm
        initialPatientId={consultation.patientId}
        initialAppointmentId={consultation.appointmentId}
        consultationId={consultationId}
        onSubmitSuccess={handleSubmitSuccess}
        onCancel={handleCancel}
      />
    </div>
  );
}
