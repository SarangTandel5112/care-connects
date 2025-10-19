/**
 * Clinic Profile Settings Section
 * Manages basic clinic information
 * Features:
 * - Clinic name, logo, address
 * - Contact details (phone, email, website)
 * - Social media links
 * - Google Maps location
 * - Description/About clinic
 */

'use client';

import React from 'react';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import { Card, Row, Col, Input, Upload, message } from 'antd';
import { UploadOutlined, SaveOutlined } from '@ant-design/icons';
import { Button } from '@/components/ui';
import { useClinicProfile, useUpdateClinicProfile } from '../hooks/useClinicSettings';
import type { ClinicProfileFormValues } from '../types/settings.types';

const { TextArea } = Input;

const validationSchema = Yup.object({
  name: Yup.string().required('Clinic name is required'),
  email: Yup.string().email('Invalid email format'),
  contactNumber: Yup.string(),
  website: Yup.string().url('Invalid URL format'),
});

export const ClinicProfileSection: React.FC = () => {
  const { data: clinicProfile, isLoading } = useClinicProfile();
  const updateProfile = useUpdateClinicProfile();

  const initialValues: ClinicProfileFormValues = {
    name: clinicProfile?.name || '',
    logoUrl: clinicProfile?.logoUrl || '',
    location: clinicProfile?.location || '',
    city: clinicProfile?.city || '',
    state: clinicProfile?.state || '',
    country: clinicProfile?.country || '',
    zipCode: clinicProfile?.zipCode || '',
    contactNumber: clinicProfile?.contactNumber || '',
    email: clinicProfile?.email || '',
    website: clinicProfile?.website || '',
    facebook: clinicProfile?.facebook || '',
    instagram: clinicProfile?.instagram || '',
    twitter: clinicProfile?.twitter || '',
    googleMapsLocation: clinicProfile?.googleMapsLocation || '',
    description: clinicProfile?.description || '',
  };

  const handleSubmit = async (values: ClinicProfileFormValues) => {
    try {
      await updateProfile.mutateAsync(values);
    } catch (error) {
      console.error('Failed to update clinic profile:', error);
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
        <h1 className="text-2xl font-bold text-gray-900">Clinic Profile</h1>
        <p className="text-gray-600 mt-1">
          Manage your clinic&apos;s basic information and branding
        </p>
      </div>

      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
        enableReinitialize
      >
        {({ values, errors, touched, handleChange, handleBlur, setFieldValue }) => (
          <Form>
            <Card className="shadow-sm">
              <div className="space-y-6">
                {/* Basic Information */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Basic Information
                  </h3>

                  <Row gutter={16}>
                    <Col span={24} className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Clinic Name <span className="text-red-500">*</span>
                      </label>
                      <Input
                        name="name"
                        value={values.name}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        placeholder="Enter clinic name"
                        status={errors.name && touched.name ? 'error' : ''}
                      />
                      {errors.name && touched.name && (
                        <div className="text-red-500 text-sm mt-1">{errors.name}</div>
                      )}
                    </Col>

                    <Col span={24} className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Clinic Logo
                      </label>
                      <div className="flex items-start space-x-4">
                        {values.logoUrl && (
                          <img
                            src={values.logoUrl}
                            alt="Clinic Logo"
                            className="w-24 h-24 object-cover rounded border"
                          />
                        )}
                        <div>
                          <Input
                            name="logoUrl"
                            value={values.logoUrl}
                            onChange={handleChange}
                            placeholder="Enter logo URL"
                            className="mb-2"
                          />
                          <p className="text-xs text-gray-500">
                            Enter logo URL or upload an image
                          </p>
                        </div>
                      </div>
                    </Col>

                    <Col span={24} className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Description
                      </label>
                      <TextArea
                        name="description"
                        value={values.description}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        rows={4}
                        placeholder="Brief description about your clinic"
                      />
                    </Col>
                  </Row>
                </div>

                {/* Address Information */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Address Information
                  </h3>

                  <Row gutter={16}>
                    <Col span={24} className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Street Address
                      </label>
                      <Input
                        name="location"
                        value={values.location}
                        onChange={handleChange}
                        placeholder="Enter street address"
                      />
                    </Col>

                    <Col xs={24} md={12} className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        City
                      </label>
                      <Input
                        name="city"
                        value={values.city}
                        onChange={handleChange}
                        placeholder="Enter city"
                      />
                    </Col>

                    <Col xs={24} md={12} className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        State
                      </label>
                      <Input
                        name="state"
                        value={values.state}
                        onChange={handleChange}
                        placeholder="Enter state"
                      />
                    </Col>

                    <Col xs={24} md={12} className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Country
                      </label>
                      <Input
                        name="country"
                        value={values.country}
                        onChange={handleChange}
                        placeholder="Enter country"
                      />
                    </Col>

                    <Col xs={24} md={12} className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        ZIP/Postal Code
                      </label>
                      <Input
                        name="zipCode"
                        value={values.zipCode}
                        onChange={handleChange}
                        placeholder="Enter ZIP code"
                      />
                    </Col>

                    <Col span={24} className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Google Maps Location
                      </label>
                      <TextArea
                        name="googleMapsLocation"
                        value={values.googleMapsLocation}
                        onChange={handleChange}
                        rows={2}
                        placeholder="Enter Google Maps embed URL or location text"
                      />
                    </Col>
                  </Row>
                </div>

                {/* Contact Information */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Contact Information
                  </h3>

                  <Row gutter={16}>
                    <Col xs={24} md={12} className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Contact Number
                      </label>
                      <Input
                        name="contactNumber"
                        value={values.contactNumber}
                        onChange={handleChange}
                        placeholder="+1 (555) 123-4567"
                      />
                    </Col>

                    <Col xs={24} md={12} className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email
                      </label>
                      <Input
                        name="email"
                        type="email"
                        value={values.email}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        placeholder="clinic@example.com"
                        status={errors.email && touched.email ? 'error' : ''}
                      />
                      {errors.email && touched.email && (
                        <div className="text-red-500 text-sm mt-1">{errors.email}</div>
                      )}
                    </Col>

                    <Col span={24} className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Website
                      </label>
                      <Input
                        name="website"
                        value={values.website}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        placeholder="https://www.yourwebsite.com"
                        status={errors.website && touched.website ? 'error' : ''}
                      />
                      {errors.website && touched.website && (
                        <div className="text-red-500 text-sm mt-1">{errors.website}</div>
                      )}
                    </Col>
                  </Row>
                </div>

                {/* Social Media */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Social Media Links
                  </h3>

                  <Row gutter={16}>
                    <Col xs={24} md={8} className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Facebook
                      </label>
                      <Input
                        name="facebook"
                        value={values.facebook}
                        onChange={handleChange}
                        placeholder="facebook.com/yourclinic"
                        prefix="@"
                      />
                    </Col>

                    <Col xs={24} md={8} className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Instagram
                      </label>
                      <Input
                        name="instagram"
                        value={values.instagram}
                        onChange={handleChange}
                        placeholder="@yourclinic"
                        prefix="@"
                      />
                    </Col>

                    <Col xs={24} md={8} className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Twitter
                      </label>
                      <Input
                        name="twitter"
                        value={values.twitter}
                        onChange={handleChange}
                        placeholder="@yourclinic"
                        prefix="@"
                      />
                    </Col>
                  </Row>
                </div>

                {/* Actions */}
                <div className="flex justify-end pt-4 border-t">
                  <Button
                    type="submit"
                    loading={updateProfile.isPending}
                    icon={<SaveOutlined />}
                  >
                    Save Changes
                  </Button>
                </div>
              </div>
            </Card>
          </Form>
        )}
      </Formik>
    </div>
  );
};

ClinicProfileSection.displayName = 'ClinicProfileSection';
