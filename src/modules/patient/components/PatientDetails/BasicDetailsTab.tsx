/**
 * Basic Details Tab Component
 * Displays and allows editing of patient basic information
 */

import React, { useState } from 'react';
import { Card, Form, Input, Select, DatePicker, Button, Row, Col, message } from 'antd';
import {
  EditOutlined,
  SaveOutlined,
  CloseOutlined,
  UserOutlined,
  EnvironmentOutlined,
  InfoCircleOutlined,
  HeartOutlined,
} from '@ant-design/icons';
import {
  Patient,
  UpdatePatient,
  Gender,
  MaritalStatus,
  PatientGroup,
} from '@/modules/patient/types/patient.types';
import { useUpdatePatient } from '@/modules/patient/hooks/usePatients';
import dayjs from 'dayjs';

const { Option } = Select;
const { TextArea } = Input;

interface BasicDetailsTabProps {
  patient: Patient;
}

export const BasicDetailsTab: React.FC<BasicDetailsTabProps> = ({ patient }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [form] = Form.useForm();
  const updatePatient = useUpdatePatient();

  // Handle edit mode toggle
  const handleEdit = () => {
    // Pre-fill form with current patient data
    form.setFieldsValue({
      firstName: patient.firstName,
      lastName: patient.lastName,
      mobile: patient.mobile,
      birthDate: patient.birthDate ? dayjs(patient.birthDate) : null,
      gender: patient.gender,
      maritalStatus: patient.maritalStatus,
      numberOfChildren: patient.numberOfChildren,
      patientGroup: patient.patientGroup,
      location: patient.location,
      city: patient.city,
      state: patient.state,
      country: patient.country,
      zipCode: patient.zipCode,
      region: patient.region,
      medicalConditions: patient.medicalConditions,
      consents: patient.consents,
      referredBy: patient.referredBy,
    });
    setIsEditing(true);
  };

  // Handle cancel
  const handleCancel = () => {
    form.resetFields();
    setIsEditing(false);
  };

  // Handle save
  const handleSave = async () => {
    try {
      const values = await form.validateFields();

      const updateData: UpdatePatient = {
        id: patient.id,
        firstName: values.firstName,
        lastName: values.lastName,
        mobile: values.mobile,
        birthDate: values.birthDate ? values.birthDate.toDate() : undefined,
        gender: values.gender,
        maritalStatus: values.maritalStatus,
        numberOfChildren: values.numberOfChildren,
        patientGroup: values.patientGroup,
        location: values.location,
        city: values.city,
        state: values.state,
        country: values.country,
        zipCode: values.zipCode,
        region: values.region,
        medicalConditions: values.medicalConditions,
        consents: values.consents,
        referredBy: values.referredBy,
      };

      await updatePatient.mutateAsync({ data: updateData, id: patient.id });
      setIsEditing(false);
      message.success('Patient details updated successfully!');
    } catch (error) {
      console.error('Failed to update patient:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Edit/Save buttons */}
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-gray-900 flex items-center">
          <UserOutlined className="mr-2 text-blue-600" />
          Basic Details
        </h2>
        <div className="flex gap-2">
          {!isEditing ? (
            <Button type="primary" icon={<EditOutlined />} onClick={handleEdit}>
              Edit Details
            </Button>
          ) : (
            <>
              <Button icon={<CloseOutlined />} onClick={handleCancel}>
                Cancel
              </Button>
              <Button
                type="primary"
                icon={<SaveOutlined />}
                onClick={handleSave}
                loading={updatePatient.isPending}
              >
                Save Changes
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Form */}
      <Card className="shadow-sm">
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            firstName: patient.firstName,
            lastName: patient.lastName,
            mobile: patient.mobile,
            birthDate: patient.birthDate ? dayjs(patient.birthDate) : null,
            gender: patient.gender,
            maritalStatus: patient.maritalStatus,
            numberOfChildren: patient.numberOfChildren,
            patientGroup: patient.patientGroup,
            location: patient.location,
            city: patient.city,
            state: patient.state,
            country: patient.country,
            zipCode: patient.zipCode,
            region: patient.region,
            medicalConditions: patient.medicalConditions,
            consents: patient.consents,
            referredBy: patient.referredBy,
          }}
        >
          {/* Personal Information Section */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2 flex items-center">
              <UserOutlined className="mr-2 text-blue-600" />
              Personal Information
            </h3>
            <Row gutter={16}>
              <Col xs={24} md={12}>
                <Form.Item
                  label="First Name"
                  name="firstName"
                  rules={[{ required: true, message: 'Please enter first name' }]}
                >
                  <Input placeholder="Enter first name" disabled={!isEditing} size="large" />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item
                  label="Last Name"
                  name="lastName"
                  rules={[{ required: true, message: 'Please enter last name' }]}
                >
                  <Input placeholder="Enter last name" disabled={!isEditing} size="large" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col xs={24} md={12}>
                <Form.Item
                  label="Mobile Number"
                  name="mobile"
                  rules={[{ required: true, message: 'Please enter mobile number' }]}
                >
                  <Input placeholder="Enter mobile number" disabled={!isEditing} size="large" />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item label="Date of Birth" name="birthDate">
                  <DatePicker
                    placeholder="Select date of birth"
                    disabled={!isEditing}
                    size="large"
                    className="w-full"
                    format="DD/MM/YYYY"
                  />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col xs={24} md={12}>
                <Form.Item label="Gender" name="gender">
                  <Select placeholder="Select gender" disabled={!isEditing} size="large">
                    <Option value={Gender.MALE}>Male</Option>
                    <Option value={Gender.FEMALE}>Female</Option>
                    <Option value={Gender.OTHER}>Other</Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item label="Marital Status" name="maritalStatus">
                  <Select placeholder="Select marital status" disabled={!isEditing} size="large">
                    <Option value={MaritalStatus.SINGLE}>Single</Option>
                    <Option value={MaritalStatus.MARRIED}>Married</Option>
                  </Select>
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col xs={24} md={12}>
                <Form.Item label="Number of Children" name="numberOfChildren">
                  <Input
                    type="number"
                    placeholder="Enter number of children"
                    disabled={!isEditing}
                    size="large"
                    min={0}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item label="Patient Group" name="patientGroup">
                  <Select placeholder="Select patient group" disabled={!isEditing} size="large">
                    <Option value={PatientGroup.FRIENDS}>Friends</Option>
                    <Option value={PatientGroup.FAMILY}>Family</Option>
                    <Option value={PatientGroup.OTHERS}>Others</Option>
                  </Select>
                </Form.Item>
              </Col>
            </Row>
          </div>

          {/* Location Information Section */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2 flex items-center">
              <EnvironmentOutlined className="mr-2 text-green-600" />
              Location Information
            </h3>
            <Row gutter={16}>
              <Col xs={24} md={12}>
                <Form.Item label="Address/Location" name="location">
                  <Input placeholder="Enter address" disabled={!isEditing} size="large" />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item label="City" name="city">
                  <Input placeholder="Enter city" disabled={!isEditing} size="large" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col xs={24} md={12}>
                <Form.Item label="State" name="state">
                  <Input placeholder="Enter state" disabled={!isEditing} size="large" />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item label="Country" name="country">
                  <Input placeholder="Enter country" disabled={!isEditing} size="large" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col xs={24} md={12}>
                <Form.Item label="Zip Code" name="zipCode">
                  <Input placeholder="Enter zip code" disabled={!isEditing} size="large" />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item label="Region" name="region">
                  <Input placeholder="Enter region" disabled={!isEditing} size="large" />
                </Form.Item>
              </Col>
            </Row>
          </div>

          {/* Medical Information Section */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2 flex items-center">
              <HeartOutlined className="mr-2 text-red-600" />
              Medical Information
            </h3>
            <Row gutter={16}>
              <Col xs={24}>
                <Form.Item
                  label="Medical Conditions / Allergies"
                  name="medicalConditions"
                  help="Press Enter to add multiple conditions"
                >
                  <Select
                    mode="tags"
                    placeholder="Add medical conditions or allergies"
                    disabled={!isEditing}
                    size="large"
                    tokenSeparators={[',']}
                  />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
              <Col xs={24}>
                <Form.Item label="Consents / Notes" name="consents">
                  <TextArea
                    rows={4}
                    placeholder="Enter consent information or additional notes"
                    disabled={!isEditing}
                    size="large"
                  />
                </Form.Item>
              </Col>
            </Row>
          </div>

          {/* Additional Information Section */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2 flex items-center">
              <InfoCircleOutlined className="mr-2 text-purple-600" />
              Additional Information
            </h3>
            <Row gutter={16}>
              <Col xs={24} md={12}>
                <Form.Item label="Referred By" name="referredBy">
                  <Input placeholder="Enter referral source" disabled={!isEditing} size="large" />
                </Form.Item>
              </Col>
            </Row>
          </div>
        </Form>
      </Card>
    </div>
  );
};

BasicDetailsTab.displayName = 'BasicDetailsTab';
