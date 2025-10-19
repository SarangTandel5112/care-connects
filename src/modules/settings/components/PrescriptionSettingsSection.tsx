/**
 * Prescription & Report Settings Section
 * Manages prescription template and report configuration
 * Features:
 * - Prescription template
 * - Digital signature upload
 * - Footer note
 * - Logo and header display options
 */

'use client';

import React from 'react';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import { Card, Row, Col, Input, Switch } from 'antd';
import { SaveOutlined, FileTextOutlined } from '@ant-design/icons';
import { Button } from '@/components/ui';
import { useClinicSettings, useUpdateClinicSettings } from '../hooks/useClinicSettings';
import type { PrescriptionSettingsFormValues } from '../types/settings.types';

const { TextArea } = Input;

const validationSchema = Yup.object({
  digitalSignatureUrl: Yup.string().url('Invalid URL format'),
});

export const PrescriptionSettingsSection: React.FC = () => {
  const { data: settings, isLoading } = useClinicSettings();
  const updateSettings = useUpdateClinicSettings();

  const initialValues: PrescriptionSettingsFormValues = {
    prescriptionTemplate: settings?.prescriptionTemplate || '',
    digitalSignatureUrl: settings?.digitalSignatureUrl || '',
    prescriptionFooterNote: settings?.prescriptionFooterNote || '',
    showClinicLogoOnPrescription: settings?.showClinicLogoOnPrescription ?? true,
    showClinicHeaderOnPrescription:
      settings?.showClinicHeaderOnPrescription ?? true,
  };

  const handleSubmit = async (values: PrescriptionSettingsFormValues) => {
    try {
      await updateSettings.mutateAsync(values);
    } catch (error) {
      console.error('Failed to update prescription settings:', error);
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
          Prescription & Report Settings
        </h1>
        <p className="text-gray-600 mt-1">
          Configure prescription templates, signatures, and report formatting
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
              {/* Prescription Template */}
              <Card className="shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  <FileTextOutlined className="mr-2" />
                  Prescription Template
                </h3>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Default Template Text
                  </label>
                  <TextArea
                    value={values.prescriptionTemplate}
                    onChange={(e) =>
                      setFieldValue('prescriptionTemplate', e.target.value)
                    }
                    rows={8}
                    placeholder="Enter default prescription template text. For example:&#10;&#10;Dear Patient,&#10;&#10;Based on your consultation, the following medications have been prescribed:&#10;[Medications will be listed here]&#10;&#10;Instructions:&#10;- Take medications as prescribed&#10;- Follow-up visit scheduled for [date]&#10;&#10;Best regards,&#10;[Doctor Name]"
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    This template will be used as the base for all prescriptions
                  </p>
                </div>
              </Card>

              {/* Digital Signature */}
              <Card className="shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Digital Signature
                </h3>

                <Row gutter={16}>
                  <Col xs={24} md={16} className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Signature Image URL
                    </label>
                    <Input
                      value={values.digitalSignatureUrl}
                      onChange={(e) =>
                        setFieldValue('digitalSignatureUrl', e.target.value)
                      }
                      placeholder="https://example.com/signature.png"
                      status={
                        errors.digitalSignatureUrl && touched.digitalSignatureUrl
                          ? 'error'
                          : ''
                      }
                    />
                    {errors.digitalSignatureUrl &&
                      touched.digitalSignatureUrl && (
                        <div className="text-red-500 text-sm mt-1">
                          {errors.digitalSignatureUrl}
                        </div>
                      )}
                    <p className="text-xs text-gray-500 mt-1">
                      Upload your signature image and paste the URL here
                    </p>
                  </Col>

                  <Col xs={24} md={8}>
                    {values.digitalSignatureUrl && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Preview
                        </label>
                        <div className="border rounded p-2 bg-gray-50">
                          <img
                            src={values.digitalSignatureUrl}
                            alt="Digital Signature"
                            className="max-w-full h-auto max-h-24"
                            onError={(e) => {
                              e.currentTarget.src = '';
                              e.currentTarget.alt = 'Invalid image URL';
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </Col>
                </Row>
              </Card>

              {/* Footer Note */}
              <Card className="shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Footer Configuration
                </h3>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Prescription Footer Note
                  </label>
                  <TextArea
                    value={values.prescriptionFooterNote}
                    onChange={(e) =>
                      setFieldValue('prescriptionFooterNote', e.target.value)
                    }
                    rows={4}
                    placeholder="Enter footer text to appear at the bottom of prescriptions. For example:&#10;&#10;Thank you for visiting [Clinic Name]&#10;For emergency, contact: [Phone Number]&#10;www.yourclinic.com"
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    This text will appear at the bottom of every prescription
                  </p>
                </div>
              </Card>

              {/* Display Options */}
              <Card className="shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Display Options
                </h3>

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <div className="font-medium text-gray-900">
                        Show Clinic Logo on Prescription
                      </div>
                      <div className="text-sm text-gray-600 mt-1">
                        Display your clinic&apos;s logo at the top of prescriptions
                      </div>
                    </div>
                    <Switch
                      checked={values.showClinicLogoOnPrescription}
                      onChange={(checked) =>
                        setFieldValue('showClinicLogoOnPrescription', checked)
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <div className="font-medium text-gray-900">
                        Show Clinic Header on Prescription
                      </div>
                      <div className="text-sm text-gray-600 mt-1">
                        Include clinic name, address, and contact details in header
                      </div>
                    </div>
                    <Switch
                      checked={values.showClinicHeaderOnPrescription}
                      onChange={(checked) =>
                        setFieldValue('showClinicHeaderOnPrescription', checked)
                      }
                    />
                  </div>
                </div>
              </Card>

              {/* Preview Section */}
              <Card className="shadow-sm bg-blue-50 border-blue-200">
                <div className="flex items-start space-x-3">
                  <FileTextOutlined className="text-blue-600 text-xl mt-1" />
                  <div>
                    <h3 className="font-semibold text-blue-900">
                      Prescription Preview
                    </h3>
                    <p className="text-sm text-blue-800 mt-2">
                      Your prescription will include:
                    </p>
                    <ul className="text-sm text-blue-800 mt-2 space-y-1">
                      {values.showClinicHeaderOnPrescription && (
                        <li>✓ Clinic header with name and contact details</li>
                      )}
                      {values.showClinicLogoOnPrescription && (
                        <li>✓ Clinic logo</li>
                      )}
                      <li>✓ Patient information</li>
                      <li>✓ Prescribed medications</li>
                      {values.prescriptionTemplate && (
                        <li>✓ Custom template text</li>
                      )}
                      {values.digitalSignatureUrl && <li>✓ Digital signature</li>}
                      {values.prescriptionFooterNote && <li>✓ Footer note</li>}
                    </ul>
                  </div>
                </div>
              </Card>

              {/* Actions */}
              <div className="flex justify-end pt-4 border-t">
                <Button
                  type="submit"
                  loading={updateSettings.isPending}
                  icon={<SaveOutlined />}
                >
                  Save Prescription Settings
                </Button>
              </div>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

PrescriptionSettingsSection.displayName = 'PrescriptionSettingsSection';
