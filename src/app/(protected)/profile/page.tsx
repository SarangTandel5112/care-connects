'use client';

/**
 * User Profile Page
 * Allows users to view and edit their profile information
 */

import React, { useState } from 'react';
import { Card, Form, Input, Button, Select, TimePicker, Skeleton, Divider, Tag } from 'antd';
import { UserOutlined, MailOutlined, PhoneOutlined, ClockCircleOutlined, CalendarOutlined } from '@ant-design/icons';
import { useUserProfile, useUpdateProfile, UpdateProfile } from '@/modules/user';
import dayjs from 'dayjs';

const { Option } = Select;

const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function ProfilePage() {
  const { data: profile, isLoading } = useUserProfile();
  const updateProfile = useUpdateProfile();
  const [isEditing, setIsEditing] = useState(false);
  const [form] = Form.useForm();

  const handleSubmit = async (values: any) => {
    const updateData: UpdateProfile = {
      fullName: values.fullName,
      email: values.email,
      phoneNumber: values.phoneNumber,
      specialty: values.specialty,
      workingDays: values.workingDays,
      workStartTime: values.workStartTime ? dayjs(values.workStartTime).format('HH:mm:ss') : undefined,
      workEndTime: values.workEndTime ? dayjs(values.workEndTime).format('HH:mm:ss') : undefined,
    };

    try {
      await updateProfile.mutateAsync(updateData);
      setIsEditing(false);
    } catch (error) {
      // Error is handled by the mutation hook
    }
  };

  const handleCancel = () => {
    form.resetFields();
    setIsEditing(false);
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <Card>
          <Skeleton active avatar paragraph={{ rows: 8 }} />
        </Card>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <Card>
          <div className="text-center py-8">
            <p className="text-gray-500">Failed to load profile</p>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
        <p className="text-gray-600 mt-1">Manage your personal information and preferences</p>
      </div>

      <Card>
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center">
              <span className="text-2xl font-bold text-white">
                {profile.fullName?.charAt(0)?.toUpperCase() || 'U'}
              </span>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{profile.fullName || 'User'}</h2>
              <div className="flex gap-2 mt-1">
                <Tag color="blue">{profile.role}</Tag>
                {profile.isActive ? (
                  <Tag color="green">Active</Tag>
                ) : (
                  <Tag color="red">Inactive</Tag>
                )}
              </div>
            </div>
          </div>
          {!isEditing && (
            <Button type="primary" onClick={() => setIsEditing(true)}>
              Edit Profile
            </Button>
          )}
        </div>

        <Divider />

        <Form
          form={form}
          layout="vertical"
          initialValues={{
            fullName: profile.fullName,
            email: profile.email,
            phoneNumber: profile.phoneNumber,
            specialty: profile.specialty,
            workingDays: profile.workingDays,
            workStartTime: profile.workStartTime ? dayjs(profile.workStartTime, 'HH:mm:ss') : undefined,
            workEndTime: profile.workEndTime ? dayjs(profile.workEndTime, 'HH:mm:ss') : undefined,
          }}
          onFinish={handleSubmit}
          disabled={!isEditing}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Full Name */}
            <Form.Item
              label="Full Name"
              name="fullName"
              rules={[
                { required: true, message: 'Please enter your full name' },
                { min: 2, message: 'Name must be at least 2 characters' },
              ]}
            >
              <Input
                prefix={<UserOutlined className="text-gray-400" />}
                placeholder="Enter your full name"
                size="large"
              />
            </Form.Item>

            {/* Email */}
            <Form.Item
              label="Email"
              name="email"
              rules={[
                { required: true, message: 'Please enter your email' },
                { type: 'email', message: 'Please enter a valid email' },
              ]}
            >
              <Input
                prefix={<MailOutlined className="text-gray-400" />}
                placeholder="Enter your email"
                size="large"
              />
            </Form.Item>

            {/* Phone Number */}
            <Form.Item
              label="Phone Number"
              name="phoneNumber"
              rules={[
                { required: true, message: 'Please enter your phone number' },
                {
                  pattern: /^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/,
                  message: 'Please enter a valid phone number',
                },
              ]}
            >
              <Input
                prefix={<PhoneOutlined className="text-gray-400" />}
                placeholder="Enter your phone number"
                size="large"
              />
            </Form.Item>

            {/* Specialty */}
            {profile.role === 'Doctor' && (
              <Form.Item label="Specialty" name="specialty">
                <Input placeholder="e.g., Dentist, Cardiologist" size="large" />
              </Form.Item>
            )}
          </div>

          <Divider orientation="left">Work Schedule</Divider>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Working Days */}
            <Form.Item label="Working Days" name="workingDays">
              <Select
                mode="multiple"
                placeholder="Select working days"
                size="large"
                suffixIcon={<CalendarOutlined />}
              >
                {DAYS_OF_WEEK.map((day) => (
                  <Option key={day} value={day}>
                    {day}
                  </Option>
                ))}
              </Select>
            </Form.Item>

            {/* Work Hours */}
            <div className="grid grid-cols-2 gap-4">
              <Form.Item label="Start Time" name="workStartTime">
                <TimePicker
                  format="HH:mm"
                  placeholder="Start time"
                  size="large"
                  suffixIcon={<ClockCircleOutlined />}
                  className="w-full"
                />
              </Form.Item>

              <Form.Item label="End Time" name="workEndTime">
                <TimePicker
                  format="HH:mm"
                  placeholder="End time"
                  size="large"
                  suffixIcon={<ClockCircleOutlined />}
                  className="w-full"
                />
              </Form.Item>
            </div>
          </div>

          {isEditing && (
            <>
              <Divider />
              <div className="flex justify-end gap-3">
                <Button size="large" onClick={handleCancel}>
                  Cancel
                </Button>
                <Button type="primary" htmlType="submit" size="large" loading={updateProfile.isPending}>
                  Save Changes
                </Button>
              </div>
            </>
          )}
        </Form>

        {!isEditing && (
          <>
            <Divider />
            <div className="text-sm text-gray-500">
              <p>
                <strong>Account Created:</strong> {new Date(profile.createdAt).toLocaleDateString()}
              </p>
              <p>
                <strong>Last Updated:</strong> {new Date(profile.updatedAt).toLocaleDateString()}
              </p>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
