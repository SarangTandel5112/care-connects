/**
 * Doctor & Staff Management Section
 * Manages clinic staff members (doctors, nurses, receptionists, etc.)
 * Features:
 * - Table view with staff list
 * - Add/Edit/Delete functionality
 * - Role and specialty management
 * - Working days and hours
 * - Active/Inactive status toggle
 */

'use client';

import React, { useState } from 'react';
import {
  Card,
  Table,
  Tag,
  Space,
  Modal,
  Form,
  Input,
  Select,
  Checkbox,
  TimePicker,
  Switch,
  Button as AntButton,
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, UserOutlined } from '@ant-design/icons';
import { Button } from '@/components/ui';
import {
  useStaffMembers,
  useCreateStaffMember,
  useUpdateStaffMember,
  useDeleteStaffMember,
} from '../hooks/useStaffManagement';
import type { StaffMember, StaffMemberFormValues } from '../types/settings.types';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';

const { Option } = Select;

const ROLES = ['Doctor', 'Nurse', 'Receptionist', 'Admin', 'Staff'];
const SPECIALTIES = [
  'Dentist',
  'Cardiologist',
  'Dermatologist',
  'Pediatrician',
  'Orthopedic',
  'General Physician',
  'Other',
];
const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const DoctorStaffSection: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null);
  const [form] = Form.useForm();

  const { data: staffMembers, isLoading } = useStaffMembers();
  const createStaff = useCreateStaffMember();
  const updateStaff = useUpdateStaffMember();
  const deleteStaff = useDeleteStaffMember();

  const handleAdd = () => {
    form.resetFields();
    setEditingStaff(null);
    setIsModalOpen(true);
  };

  const handleEdit = (record: StaffMember) => {
    setEditingStaff(record);
    form.setFieldsValue({
      fullName: record.fullName,
      email: record.email,
      phoneNumber: record.phoneNumber,
      role: record.role,
      specialty: record.specialty,
      workingDays: record.workingDays || [],
      workStartTime: record.workStartTime ? dayjs(record.workStartTime, 'HH:mm:ss') : null,
      workEndTime: record.workEndTime ? dayjs(record.workEndTime, 'HH:mm:ss') : null,
      isActive: record.isActive,
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    Modal.confirm({
      title: 'Delete Staff Member',
      content: 'Are you sure you want to delete this staff member?',
      okText: 'Delete',
      okType: 'danger',
      onOk: async () => {
        await deleteStaff.mutateAsync(id);
      },
    });
  };

  const handleSubmit = async (values: StaffMemberFormValues) => {
    try {
      const payload = {
        ...values,
        workStartTime: values.workStartTime
          ? dayjs(values.workStartTime).format('HH:mm:ss')
          : undefined,
        workEndTime: values.workEndTime ? dayjs(values.workEndTime).format('HH:mm:ss') : undefined,
      };

      if (editingStaff) {
        await updateStaff.mutateAsync({
          id: editingStaff.id,
          data: payload,
        });
      } else {
        await createStaff.mutateAsync({
          ...payload,
          password: 'defaultPassword123', // In production, generate or ask for password
        });
      }

      setIsModalOpen(false);
      form.resetFields();
    } catch (error) {
      console.error('Failed to save staff member:', error);
    }
  };

  const columns: ColumnsType<StaffMember> = [
    {
      title: 'Name',
      dataIndex: 'fullName',
      key: 'fullName',
      width: 200,
      render: (text, record) => (
        <div className="flex items-center space-x-2">
          <UserOutlined className="text-gray-400" />
          <span className="font-medium">{text || 'N/A'}</span>
        </div>
      ),
    },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
      width: 120,
      render: (role) => <Tag color={role === 'Doctor' ? 'blue' : 'default'}>{role || 'N/A'}</Tag>,
    },
    {
      title: 'Specialty',
      dataIndex: 'specialty',
      key: 'specialty',
      width: 150,
      render: (specialty) => specialty || '—',
    },
    {
      title: 'Contact',
      key: 'contact',
      width: 200,
      render: (_, record) => (
        <div className="text-sm">
          <div>{record.email || '—'}</div>
          <div className="text-gray-500">{record.phoneNumber || '—'}</div>
        </div>
      ),
    },
    {
      title: 'Working Days',
      dataIndex: 'workingDays',
      key: 'workingDays',
      width: 180,
      render: (days: string[]) => (
        <div className="text-sm">{days && days.length > 0 ? days.join(', ') : '—'}</div>
      ),
    },
    {
      title: 'Timing',
      key: 'timing',
      width: 120,
      render: (_, record) => (
        <div className="text-sm">
          {record.workStartTime && record.workEndTime
            ? `${record.workStartTime.substring(0, 5)} - ${record.workEndTime.substring(0, 5)}`
            : '—'}
        </div>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'isActive',
      key: 'isActive',
      width: 100,
      render: (isActive) => (
        <Tag color={isActive ? 'green' : 'red'}>{isActive ? 'Active' : 'Inactive'}</Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 100,
      render: (_, record) => (
        <Space>
          <AntButton
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
            title="Edit"
          />
          <AntButton
            type="link"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record.id)}
            title="Delete"
          />
        </Space>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 sm:p-6 rounded-lg border border-blue-200">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
              Doctor & Staff Management
            </h1>
            <p className="text-sm sm:text-base text-gray-600 mt-1">
              Manage your clinic&apos;s team members and their schedules
            </p>
          </div>

          {/* Add Button - Responsive positioning */}
          <div className="flex justify-center sm:justify-end">
            <AntButton
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleAdd}
              className="bg-blue-600 hover:bg-blue-700 border-blue-600 hover:border-blue-700 w-full sm:w-auto"
            >
              Add Staff Member
            </AntButton>
          </div>
        </div>
      </div>

      <Card className="shadow-lg border-0 bg-white">
        <div className="max-h-[600px] overflow-y-auto">
          <Table
            columns={columns}
            dataSource={staffMembers || []}
            loading={isLoading}
            rowKey="id"
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showTotal: (total) => `Total ${total} members`,
            }}
            scroll={{ y: 500 }}
            className="[&_.ant-table-thead>tr>th]:bg-gradient-to-r [&_.ant-table-thead>tr>th]:from-blue-50 [&_.ant-table-thead>tr>th]:to-indigo-50 [&_.ant-table-thead>tr>th]:border-blue-200 [&_.ant-table-thead>tr>th]:text-blue-900 [&_.ant-table-thead>tr>th]:font-semibold [&_.ant-table-tbody>tr:hover]:bg-blue-50/30"
          />
        </div>
      </Card>

      {/* Add/Edit Modal */}
      <Modal
        title={
          <div className="flex items-center space-x-2">
            <UserOutlined className="text-blue-600" />
            <span className="text-lg font-semibold text-gray-800">
              {editingStaff ? 'Edit Staff Member' : 'Add Staff Member'}
            </span>
          </div>
        }
        open={isModalOpen}
        onCancel={() => {
          setIsModalOpen(false);
          form.resetFields();
        }}
        footer={null}
        width={700}
        className="[&_.ant-modal-header]:bg-gradient-to-r [&_.ant-modal-header]:from-blue-50 [&_.ant-modal-header]:to-indigo-50 [&_.ant-modal-header]:border-blue-200"
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit} className="mt-4">
          <Form.Item
            label="Full Name"
            name="fullName"
            rules={[{ required: true, message: 'Please enter full name' }]}
          >
            <Input placeholder="Enter full name" />
          </Form.Item>

          <Form.Item
            label="Email"
            name="email"
            rules={[
              { required: true, message: 'Please enter email' },
              { type: 'email', message: 'Please enter a valid email' },
            ]}
          >
            <Input placeholder="email@example.com" />
          </Form.Item>

          <Form.Item label="Phone Number" name="phoneNumber">
            <Input placeholder="+1 (555) 123-4567" />
          </Form.Item>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              label="Role"
              name="role"
              rules={[{ required: true, message: 'Please select role' }]}
            >
              <Select placeholder="Select role">
                {ROLES.map((role) => (
                  <Option key={role} value={role}>
                    {role}
                  </Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item label="Specialty" name="specialty">
              <Select placeholder="Select specialty">
                {SPECIALTIES.map((specialty) => (
                  <Option key={specialty} value={specialty}>
                    {specialty}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </div>

          <Form.Item label="Working Days" name="workingDays">
            <Checkbox.Group options={DAYS_OF_WEEK} />
          </Form.Item>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item label="Start Time" name="workStartTime">
              <TimePicker format="HH:mm" className="w-full" />
            </Form.Item>

            <Form.Item label="End Time" name="workEndTime">
              <TimePicker format="HH:mm" className="w-full" />
            </Form.Item>
          </div>

          <Form.Item label="Active Status" name="isActive" valuePropName="checked">
            <Switch checkedChildren="Active" unCheckedChildren="Inactive" />
          </Form.Item>

          <div className="flex justify-end space-x-2 pt-4 border-t">
            <Button
              variant="secondary"
              onClick={() => {
                setIsModalOpen(false);
                form.resetFields();
              }}
              className="border-gray-300 text-gray-700 hover:border-gray-400 hover:text-gray-800"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              loading={createStaff.isPending || updateStaff.isPending}
              className="bg-blue-600 hover:bg-blue-700 border-blue-600 hover:border-blue-700"
            >
              {editingStaff ? 'Update' : 'Create'}
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

DoctorStaffSection.displayName = 'DoctorStaffSection';
