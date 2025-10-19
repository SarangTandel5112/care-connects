/**
 * Consultation & Appointment Settings Section
 * Manages consultation and appointment configuration
 * Features:
 * - Default consultation duration
 * - Max patients per slot
 * - Auto-confirm appointments
 * - Reminder settings
 * - Cancellation policy
 */

'use client';

import React from 'react';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import { Card, Row, Col, InputNumber, Switch, Input } from 'antd';
import { SaveOutlined, CalendarOutlined } from '@ant-design/icons';
import { Button } from '@/components/ui';
import { useClinicSettings, useUpdateClinicSettings } from '../hooks/useClinicSettings';
import type { ConsultationSettingsFormValues } from '../types/settings.types';

const { TextArea } = Input;

const validationSchema = Yup.object({
  consultationFees: Yup.number()
    .min(0, 'Fees cannot be negative')
    .required('Consultation fees is required'),
  defaultConsultationDuration: Yup.number()
    .min(5, 'Minimum 5 minutes')
    .max(480, 'Maximum 8 hours')
    .required('Consultation duration is required'),
  maxPatientsPerSlot: Yup.number()
    .min(1, 'Minimum 1 patient')
    .max(100, 'Maximum 100 patients')
    .required('Max patients is required'),
  reminderTimeBefore: Yup.number().min(0),
});

export const ConsultationSettingsSection: React.FC = () => {
  const { data: settings, isLoading } = useClinicSettings();
  const updateSettings = useUpdateClinicSettings();

  const initialValues: ConsultationSettingsFormValues = {
    consultationFees: settings?.consultationFees || 0,
    defaultConsultationDuration: settings?.defaultConsultationDuration || 30,
    maxPatientsPerSlot: settings?.maxPatientsPerSlot || 1,
    autoConfirmAppointments: settings?.autoConfirmAppointments || false,
    enableReminders: settings?.enableReminders || false,
    reminderTimeBefore: settings?.reminderTimeBefore || 60,
    cancellationPolicy: settings?.cancellationPolicy || '',
  };

  const handleSubmit = async (values: ConsultationSettingsFormValues) => {
    try {
      // Ensure numeric fields are actually numbers, not strings
      const payload = {
        ...values,
        consultationFees: Number(values.consultationFees) || 0,
        defaultConsultationDuration: Number(values.defaultConsultationDuration) || 30,
        maxPatientsPerSlot: Number(values.maxPatientsPerSlot) || 1,
        reminderTimeBefore: Number(values.reminderTimeBefore) || 60,
      };
      await updateSettings.mutateAsync(payload);
    } catch (error) {
      console.error('Failed to update consultation settings:', error);
    }
  };

  if (isLoading) {
    return (
      <Card loading={true}>
        <div className="h-96" />
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Consultation & Appointment Settings
        </h1>
        <p className="text-gray-600 mt-1">
          Configure consultation duration, slots, and appointment policies
        </p>
      </div>

      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
        enableReinitialize
      >
        {({ values, errors, touched, setFieldValue }) => (
          <Form>
            <div className="space-y-6">
              {/* Consultation Settings */}
              <Card className="shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  <CalendarOutlined className="mr-2" />
                  Consultation Configuration
                </h3>

                <Row gutter={16}>
                  <Col xs={24} md={12} className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Consultation Fees <span className="text-red-500">*</span>
                    </label>
                    <InputNumber
                      value={values.consultationFees}
                      onChange={(value) =>
                        setFieldValue('consultationFees', value || 0)
                      }
                      min={0}
                      precision={2}
                      className="w-full"
                      placeholder="500"
                      prefix="₹"
                    />
                    {errors.consultationFees && touched.consultationFees && (
                      <div className="text-red-500 text-sm mt-1">
                        {errors.consultationFees}
                      </div>
                    )}
                    <p className="text-xs text-gray-500 mt-1">
                      Default fees charged per consultation
                    </p>
                  </Col>

                  <Col xs={24} md={12} className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Default Consultation Duration (minutes){' '}
                      <span className="text-red-500">*</span>
                    </label>
                    <InputNumber
                      value={values.defaultConsultationDuration}
                      onChange={(value) =>
                        setFieldValue('defaultConsultationDuration', value || 30)
                      }
                      min={5}
                      max={480}
                      className="w-full"
                      placeholder="30"
                    />
                    {errors.defaultConsultationDuration &&
                      touched.defaultConsultationDuration && (
                        <div className="text-red-500 text-sm mt-1">
                          {errors.defaultConsultationDuration}
                        </div>
                      )}
                    <p className="text-xs text-gray-500 mt-1">
                      Common values: 15, 30, 45, 60 minutes
                    </p>
                  </Col>

                  <Col xs={24} md={12} className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Max Patients per Slot <span className="text-red-500">*</span>
                    </label>
                    <InputNumber
                      value={values.maxPatientsPerSlot}
                      onChange={(value) =>
                        setFieldValue('maxPatientsPerSlot', value || 1)
                      }
                      min={1}
                      max={100}
                      className="w-full"
                      placeholder="1"
                    />
                    {errors.maxPatientsPerSlot && touched.maxPatientsPerSlot && (
                      <div className="text-red-500 text-sm mt-1">
                        {errors.maxPatientsPerSlot}
                      </div>
                    )}
                    <p className="text-xs text-gray-500 mt-1">
                      Number of patients that can book the same time slot
                    </p>
                  </Col>
                </Row>
              </Card>

              {/* Appointment Management */}
              <Card className="shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Appointment Management
                </h3>

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <div className="font-medium text-gray-900">
                        Auto-confirm Appointments
                      </div>
                      <div className="text-sm text-gray-600 mt-1">
                        Automatically confirm new appointments without manual review
                      </div>
                    </div>
                    <Switch
                      checked={values.autoConfirmAppointments}
                      onChange={(checked) =>
                        setFieldValue('autoConfirmAppointments', checked)
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <div className="font-medium text-gray-900">
                        Enable Appointment Reminders
                      </div>
                      <div className="text-sm text-gray-600 mt-1">
                        Send automated reminders to patients before appointments
                      </div>
                    </div>
                    <Switch
                      checked={values.enableReminders}
                      onChange={(checked) =>
                        setFieldValue('enableReminders', checked)
                      }
                    />
                  </div>

                  {values.enableReminders && (
                    <div className="pl-4 border-l-2 border-blue-500">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Reminder Time Before Appointment (minutes)
                      </label>
                      <InputNumber
                        value={values.reminderTimeBefore}
                        onChange={(value) =>
                          setFieldValue('reminderTimeBefore', value || 60)
                        }
                        min={0}
                        max={1440}
                        className="w-full max-w-xs"
                        placeholder="60"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Common values: 30 minutes, 1 hour (60), 1 day (1440)
                      </p>
                    </div>
                  )}
                </div>
              </Card>

              {/* Cancellation Policy */}
              <Card className="shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Cancellation Policy
                </h3>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Policy Details
                  </label>
                  <TextArea
                    value={values.cancellationPolicy}
                    onChange={(e) =>
                      setFieldValue('cancellationPolicy', e.target.value)
                    }
                    rows={5}
                    placeholder="Enter your clinic's cancellation policy. For example:&#10;- Cancellations must be made at least 24 hours in advance&#10;- Late cancellations may incur a fee&#10;- No-shows will be charged full consultation fee"
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    This policy will be shown to patients when booking appointments
                  </p>
                </div>
              </Card>

              {/* Actions */}
              <div className="flex justify-end pt-4 border-t">
                <Button
                  type="submit"
                  loading={updateSettings.isPending}
                  icon={<SaveOutlined />}
                >
                  Save Consultation Settings
                </Button>
              </div>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

ConsultationSettingsSection.displayName = 'ConsultationSettingsSection';
