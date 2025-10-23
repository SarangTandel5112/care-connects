/**
 * Patient Modal
 * Universal modal for viewing, creating, and updating patients
 */

import React, { useMemo, useCallback, memo } from 'react';
import { Formik, Form, Field, ErrorMessage, FieldProps } from 'formik';
import { Button, Modal } from '@/components/ui';
import { Input } from '@/components/ui';
import { Select } from 'antd';
import { UserOutlined, HomeOutlined, InfoCircleOutlined } from '@ant-design/icons';
import { useAppSelector } from '@/store/hooks';
import { selectMedicalConditions } from '@/store/slices/medicalConditionsSlice';
import * as Yup from 'yup';
import {
  Patient,
  CreatePatient,
  UpdatePatient,
  Gender,
  PatientGroup,
} from '../types/patient.types';
import { ModalMode, isCreateMode, isEditMode, isViewMode } from '@/types/modal.types';

// Get validation schema based on mode
const getValidationSchema = (mode: ModalMode) => {
  if (isViewMode(mode)) {
    // No validation for view mode
    return Yup.object({});
  }

  // For create mode, all required fields are mandatory
  // For edit mode, only validate required fields and validate optional fields only if they have values

  return Yup.object({
    firstName: Yup.string().required('First name is required'),
    lastName: Yup.string().required('Last name is required'),
    mobile: Yup.string()
      .required('Mobile number is required')
      .matches(/^[0-9]{10}$/, 'Mobile number must be exactly 10 digits'),
    location: Yup.string().nullable().optional(),
    patientGroup: Yup.string().oneOf(Object.values(PatientGroup)).nullable().optional(),
    birthDate: Yup.date().nullable().optional(),
    gender: Yup.string().oneOf(Object.values(Gender)).nullable().optional(),
    age: Yup.number().min(0).max(150).nullable().optional(),
    profilePic: Yup.string().url('Invalid URL').nullable().optional(),
    numberOfChildren: Yup.number().min(0).nullable().optional(),
    country: Yup.string().nullable().optional(),
    state: Yup.string().nullable().optional(),
    city: Yup.string().nullable().optional(),
    region: Yup.string().nullable().optional(),
    zipCode: Yup.string().nullable().optional(),
    referredBy: Yup.string().nullable().optional(),
    consents: Yup.string().nullable().optional(),
    medicalConditions: Yup.array().of(Yup.string()).nullable().optional(),
  });
};

interface PatientModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: ModalMode;
  patient?: Patient;
  onSave?: (data: CreatePatient | UpdatePatient) => void;
  isLoading?: boolean;
}

const PatientModalComponent: React.FC<PatientModalProps> = ({
  isOpen,
  onClose,
  mode,
  patient,
  onSave,
  isLoading = false,
}) => {
  // Get medical conditions from Redux store using selector
  const medicalConditions = useAppSelector(selectMedicalConditions);

  // Get initial values based on mode (memoized)
  const initialValues = useMemo((): CreatePatient | UpdatePatient => {
    if (isCreateMode(mode)) {
      return {
        firstName: '',
        lastName: '',
        mobile: '',
      };
    } else if (isEditMode(mode) || isViewMode(mode)) {
      const patientData = patient || ({} as Patient);

      const initialValues: CreatePatient | UpdatePatient = {
        firstName: patientData.firstName || '',
        lastName: patientData.lastName || '',
        mobile: patientData.mobile || '',
        location: patientData.location || '',
        patientGroup: patientData.patientGroup || undefined,
        birthDate: patientData.birthDate || undefined,
        gender: patientData.gender || undefined,
        age: patientData.age || undefined,
        profilePic: patientData.profilePic || '',
        numberOfChildren: patientData.numberOfChildren || undefined,
        country: patientData.country || '',
        state: patientData.state || '',
        city: patientData.city || '',
        region: patientData.region || '',
        zipCode: patientData.zipCode || '',
        referredBy: patientData.referredBy || '',
        consents: patientData.consents || '',
        medicalConditions: patientData.medicalConditions || [],
        // Don't include id in form data - it should only be in the URL
      };

      return initialValues;
    }
    return {
      firstName: '',
      lastName: '',
      mobile: '',
    };
  }, [mode, patient]);

  const title = useMemo(() => {
    switch (mode) {
      case 'create':
        return 'Add New Patient';
      case 'edit':
        return 'Edit Patient';
      case 'view':
        return 'Patient Details';
      default:
        return 'Patient';
    }
  }, [mode]);

  const handleSubmit = useCallback(
    (values: CreatePatient | UpdatePatient) => {
      // Clean up the data before submitting
      const cleanedValues = Object.fromEntries(
        Object.entries(values).map(([key, value]) => [
          key,
          value === null || value === undefined || value === '' ? undefined : value,
        ])
      );

      onSave?.(cleanedValues as CreatePatient | UpdatePatient);
    },
    [onSave]
  );

  const renderFooter = useCallback(() => {
    if (isViewMode(mode)) return null;

    return (
      <div className="flex justify-end space-x-2">
        <Button variant="secondary" onClick={onClose} disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" form="patient-form" loading={isLoading} disabled={isLoading}>
          {isCreateMode(mode) ? 'Create Patient' : 'Update Patient'}
        </Button>
      </div>
    );
  }, [mode, onClose, isLoading]);

  const renderForm = useCallback(
    () => (
      <Formik
        initialValues={initialValues}
        validationSchema={getValidationSchema(mode)}
        onSubmit={handleSubmit}
        enableReinitialize
      >
        {({ setFieldValue, errors, touched }) => (
          <Form id="patient-form" className="space-y-6">
            {/* Basic Information Section */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center">
                <UserOutlined className="mr-2 text-blue-600" />
                Basic Information
              </h3>

              {/* Name and Phone Fields - 3 columns */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    First Name *
                  </label>
                  <Field name="firstName">
                    {({ field }: FieldProps) => (
                      <Input
                        {...field}
                        placeholder="Enter first name"
                        disabled={isViewMode(mode)}
                        className={errors.firstName && touched.firstName ? 'border-red-500' : ''}
                      />
                    )}
                  </Field>
                  <ErrorMessage
                    name="firstName"
                    component="p"
                    className="text-red-500 text-xs mt-1"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Last Name *
                  </label>
                  <Field name="lastName">
                    {({ field }: FieldProps) => (
                      <Input
                        {...field}
                        placeholder="Enter last name"
                        disabled={isViewMode(mode)}
                        className={errors.lastName && touched.lastName ? 'border-red-500' : ''}
                      />
                    )}
                  </Field>
                  <ErrorMessage
                    name="lastName"
                    component="p"
                    className="text-red-500 text-xs mt-1"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone Number *
                  </label>
                  <Field name="mobile">
                    {({ field }: FieldProps) => (
                      <Input
                        {...field}
                        placeholder="Enter 10-digit mobile number"
                        disabled={mode === 'view'}
                        className={errors.mobile && touched.mobile ? 'border-red-500' : ''}
                      />
                    )}
                  </Field>
                  <ErrorMessage name="mobile" component="p" className="text-red-500 text-xs mt-1" />
                </div>
              </div>

              {/* Gender, Age, and Patient Group - 3 columns */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                  <Field name="gender">
                    {({ field }: FieldProps) => (
                      <select
                        {...field}
                        disabled={isViewMode(mode)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
                      >
                        <option value="">Select gender</option>
                        {Object.values(Gender).map((gender) => (
                          <option key={gender} value={gender}>
                            {gender}
                          </option>
                        ))}
                      </select>
                    )}
                  </Field>
                  <ErrorMessage name="gender" component="p" className="text-red-500 text-xs mt-1" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Age</label>
                  <Field name="age">
                    {({ field }: FieldProps) => (
                      <Input
                        {...field}
                        type="number"
                        onChange={(e) =>
                          setFieldValue(
                            'age',
                            e.target.value ? parseInt(e.target.value) : undefined
                          )
                        }
                        placeholder="Enter age"
                        disabled={isViewMode(mode)}
                      />
                    )}
                  </Field>
                  <ErrorMessage name="age" component="p" className="text-red-500 text-xs mt-1" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Patient Group
                  </label>
                  <Field name="patientGroup">
                    {({ field }: FieldProps) => (
                      <select
                        {...field}
                        disabled={isViewMode(mode)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
                      >
                        <option value="">Select group</option>
                        {Object.values(PatientGroup).map((group) => (
                          <option key={group} value={group}>
                            {group}
                          </option>
                        ))}
                      </select>
                    )}
                  </Field>
                  <ErrorMessage
                    name="patientGroup"
                    component="p"
                    className="text-red-500 text-xs mt-1"
                  />
                </div>
              </div>

              {/* Number of Children - single field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Number of Children
                </label>
                <Field name="numberOfChildren">
                  {({ field }: FieldProps) => (
                    <Input
                      {...field}
                      type="number"
                      onChange={(e) =>
                        setFieldValue(
                          'numberOfChildren',
                          e.target.value ? parseInt(e.target.value) : undefined
                        )
                      }
                      placeholder="Enter number of children"
                      disabled={isViewMode(mode)}
                    />
                  )}
                </Field>
                <ErrorMessage
                  name="numberOfChildren"
                  component="p"
                  className="text-red-500 text-xs mt-1"
                />
              </div>
            </div>

            {/* Personal Information Section - Removed since fields moved to Basic Info */}

            {/* Address Information Section */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center">
                <HomeOutlined className="mr-2 text-purple-600" />
                Address Information
              </h3>
              <div className="space-y-4">
                {/* Location/Address and City - 75% and 25% split */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="md:col-span-3">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Location/Address
                    </label>
                    <Field name="location">
                      {({ field }: FieldProps) => (
                        <Input
                          {...field}
                          placeholder="Enter location/address"
                          disabled={isViewMode(mode)}
                        />
                      )}
                    </Field>
                    <ErrorMessage
                      name="location"
                      component="p"
                      className="text-red-500 text-xs mt-1"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                    <Field name="city">
                      {({ field }: FieldProps) => (
                        <Input {...field} placeholder="Enter city" disabled={isViewMode(mode)} />
                      )}
                    </Field>
                    <ErrorMessage name="city" component="p" className="text-red-500 text-xs mt-1" />
                  </div>
                </div>

                {/* State, Country, ZIP Code, Region - 4 columns */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                    <Field name="state">
                      {({ field }: FieldProps) => (
                        <Input {...field} placeholder="Enter state" disabled={isViewMode(mode)} />
                      )}
                    </Field>
                    <ErrorMessage
                      name="state"
                      component="p"
                      className="text-red-500 text-xs mt-1"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
                    <Field name="country">
                      {({ field }: FieldProps) => (
                        <Input {...field} placeholder="Enter country" disabled={isViewMode(mode)} />
                      )}
                    </Field>
                    <ErrorMessage
                      name="country"
                      component="p"
                      className="text-red-500 text-xs mt-1"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">ZIP Code</label>
                    <Field name="zipCode">
                      {({ field }: FieldProps) => (
                        <Input
                          {...field}
                          placeholder="Enter ZIP code"
                          disabled={isViewMode(mode)}
                        />
                      )}
                    </Field>
                    <ErrorMessage
                      name="zipCode"
                      component="p"
                      className="text-red-500 text-xs mt-1"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Region</label>
                    <Field name="region">
                      {({ field }: FieldProps) => (
                        <Input {...field} placeholder="Enter region" disabled={isViewMode(mode)} />
                      )}
                    </Field>
                    <ErrorMessage
                      name="region"
                      component="p"
                      className="text-red-500 text-xs mt-1"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Additional Information Section */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center">
                <InfoCircleOutlined className="mr-2 text-orange-600" />
                Additional Information
              </h3>
              <div className="space-y-4">
                {/* Referred By and Medical Conditions - 2 columns */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Referred By
                    </label>
                    <Field name="referredBy">
                      {({ field }: FieldProps) => (
                        <Input
                          {...field}
                          placeholder="Who referred this patient?"
                          disabled={isViewMode(mode)}
                          className="h-10 flex items-center"
                        />
                      )}
                    </Field>
                    <ErrorMessage
                      name="referredBy"
                      component="p"
                      className="text-red-500 text-xs mt-1"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Medical Conditions
                    </label>
                    <Field name="medicalConditions">
                      {({ field }: FieldProps) => (
                        <Select
                          mode="tags"
                          style={{ width: '100%' }}
                          placeholder="Select or type medical conditions"
                          value={field.value || []}
                          onChange={(value) => setFieldValue('medicalConditions', value)}
                          disabled={isViewMode(mode)}
                          allowClear
                          showSearch
                          maxTagCount={5}
                          maxTagTextLength={15}
                          options={
                            Array.isArray(medicalConditions)
                              ? medicalConditions.map((condition) => ({
                                  label: condition.name,
                                  value: condition.name,
                                }))
                              : []
                          }
                        />
                      )}
                    </Field>
                    <ErrorMessage
                      name="medicalConditions"
                      component="p"
                      className="text-red-500 text-xs mt-1"
                    />
                  </div>
                </div>

                {/* Consents - full width */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Consents</label>
                  <Field name="consents">
                    {({ field }: FieldProps) => (
                      <textarea
                        {...field}
                        placeholder="Enter consent details"
                        disabled={isViewMode(mode)}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    )}
                  </Field>
                  <ErrorMessage
                    name="consents"
                    component="p"
                    className="text-red-500 text-xs mt-1"
                  />
                </div>
              </div>
            </div>
          </Form>
        )}
      </Formik>
    ),
    [initialValues, mode, handleSubmit, medicalConditions]
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="2xl" footer={renderFooter()}>
      {renderForm()}
    </Modal>
  );
};

// Memoize component to prevent unnecessary re-renders
export const PatientModal = memo(PatientModalComponent);
PatientModal.displayName = 'PatientModal';
