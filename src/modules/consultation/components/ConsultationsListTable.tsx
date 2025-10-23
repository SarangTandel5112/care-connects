'use client';

/**
 * Consultations List Table Component
 * Displays all consultations for a clinic with filtering, search, and sort capabilities
 */

import React, { useState, useMemo } from 'react';
import { Table, Card, Input, DatePicker, Space, Button, Tag, Typography } from 'antd';
import { SearchOutlined, EyeOutlined, ClearOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { useRouter } from 'next/navigation';
import { ConsultationListDto } from '../types/consultation.types';
import { useConsultationsList } from '../hooks/useConsultations';

const { RangePicker } = DatePicker;
const { Text } = Typography;

/**
 * Get color for payment status tag
 */
const getPaymentStatusColor = (status?: string): string => {
  if (!status) return 'default';

  switch (status.toLowerCase()) {
    case 'paid':
      return 'success';
    case 'pending':
      return 'warning';
    case 'partially paid':
      return 'processing';
    case 'failed':
      return 'error';
    case 'refunded':
      return 'default';
    case 'cancelled':
      return 'default';
    default:
      return 'default';
  }
};

/**
 * Format currency
 */
const formatCurrency = (amount?: number | string): string => {
  if (amount === undefined || amount === null) return '-';
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (isNaN(numAmount)) return '-';
  return `₹${numAmount.toFixed(2)}`;
};

interface ConsultationsListTableProps {
  className?: string;
}

export const ConsultationsListTable: React.FC<ConsultationsListTableProps> = ({ className }) => {
  const router = useRouter();

  // Filter states
  const [searchText, setSearchText] = useState('');
  const [patientIdFilter, setPatientIdFilter] = useState<string | undefined>();
  const [doctorIdFilter, setDoctorIdFilter] = useState<string | undefined>();
  const [dateRange, setDateRange] = useState<[string, string] | undefined>();

  // Build filters for API
  const apiFilters = useMemo(() => {
    const filters: {
      patientId?: string;
      doctorId?: string;
      fromDate?: string;
      toDate?: string;
    } = {};

    if (patientIdFilter) filters.patientId = patientIdFilter;
    if (doctorIdFilter) filters.doctorId = doctorIdFilter;
    if (dateRange) {
      filters.fromDate = dateRange[0];
      filters.toDate = dateRange[1];
    }

    return filters;
  }, [patientIdFilter, doctorIdFilter, dateRange]);

  // Fetch data with filters
  const { data: consultations, isLoading, error } = useConsultationsList(apiFilters);

  // Client-side search filtering
  const filteredData = useMemo(() => {
    if (!consultations) return [];
    if (!searchText) return consultations;

    const lowerSearch = searchText.toLowerCase();
    return consultations.filter(
      (item) =>
        item.patientName?.toLowerCase().includes(lowerSearch) ||
        item.patientMobile?.toLowerCase().includes(lowerSearch) ||
        item.doctorName?.toLowerCase().includes(lowerSearch) ||
        item.procedures?.toLowerCase().includes(lowerSearch) ||
        item.complaints?.toLowerCase().includes(lowerSearch)
    );
  }, [consultations, searchText]);

  // Clear all filters
  const handleClearFilters = () => {
    setSearchText('');
    setPatientIdFilter(undefined);
    setDoctorIdFilter(undefined);
    setDateRange(undefined);
  };

  // Handle row click - navigate to consultation details
  const handleRowClick = (record: ConsultationListDto) => {
    router.push(`/consultations/${record.id}`);
  };

  // Table columns
  const columns: ColumnsType<ConsultationListDto> = [
    {
      title: 'Date',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      render: (date: Date) => {
        if (!date) return '-';
        const formattedDate = dayjs(date).format('DD MMM YYYY');
        const formattedTime = dayjs(date).format('hh:mm A');
        return (
          <div>
            <div style={{ fontWeight: 500 }}>{formattedDate}</div>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {formattedTime}
            </Text>
          </div>
        );
      },
      sorter: (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      defaultSortOrder: 'descend',
    },
    {
      title: 'Patient Name',
      dataIndex: 'patientName',
      key: 'patientName',
      width: 200,
      render: (name: string, record) => (
        <div>
          <div style={{ fontWeight: 500 }}>{name}</div>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {record.patientMobile}
          </Text>
        </div>
      ),
      sorter: (a, b) => a.patientName.localeCompare(b.patientName),
    },
    {
      title: 'Doctor',
      dataIndex: 'doctorName',
      key: 'doctorName',
      width: 150,
      sorter: (a, b) => a.doctorName.localeCompare(b.doctorName),
    },
    {
      title: 'Procedures',
      dataIndex: 'procedures',
      key: 'procedures',
      ellipsis: true,
      render: (procedures?: string) => procedures || '-',
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }) => (
        <div style={{ padding: 8 }}>
          <Input
            placeholder="Search procedures"
            value={selectedKeys[0]}
            onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
            onPressEnter={() => confirm()}
            style={{ marginBottom: 8, display: 'block' }}
          />
          <Space>
            <Button
              type="primary"
              onClick={() => confirm()}
              icon={<SearchOutlined />}
              size="small"
              style={{ width: 90 }}
            >
              Search
            </Button>
            <Button onClick={() => clearFilters && clearFilters()} size="small" style={{ width: 90 }}>
              Reset
            </Button>
          </Space>
        </div>
      ),
      filterIcon: (filtered) => <SearchOutlined style={{ color: filtered ? '#1890ff' : undefined }} />,
      onFilter: (value, record) =>
        record.procedures?.toLowerCase().includes((value as string).toLowerCase()) || false,
    },
    {
      title: 'Complaints',
      dataIndex: 'complaints',
      key: 'complaints',
      ellipsis: true,
      render: (complaints?: string) => complaints || '-',
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }) => (
        <div style={{ padding: 8 }}>
          <Input
            placeholder="Search complaints"
            value={selectedKeys[0]}
            onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
            onPressEnter={() => confirm()}
            style={{ marginBottom: 8, display: 'block' }}
          />
          <Space>
            <Button
              type="primary"
              onClick={() => confirm()}
              icon={<SearchOutlined />}
              size="small"
              style={{ width: 90 }}
            >
              Search
            </Button>
            <Button onClick={() => clearFilters && clearFilters()} size="small" style={{ width: 90 }}>
              Reset
            </Button>
          </Space>
        </div>
      ),
      filterIcon: (filtered) => <SearchOutlined style={{ color: filtered ? '#1890ff' : undefined }} />,
      onFilter: (value, record) =>
        record.complaints?.toLowerCase().includes((value as string).toLowerCase()) || false,
    },
    {
      title: 'Total Amount',
      dataIndex: 'totalAmount',
      key: 'totalAmount',
      width: 130,
      align: 'right',
      render: (amount?: number) => formatCurrency(amount),
      sorter: (a, b) => (a.totalAmount ?? 0) - (b.totalAmount ?? 0),
    },
    {
      title: 'Pending',
      dataIndex: 'pendingAmount',
      key: 'pendingAmount',
      width: 120,
      align: 'right',
      render: (amount?: number) => (
        <span style={{ color: amount && amount > 0 ? '#ff4d4f' : '#52c41a' }}>
          {formatCurrency(amount)}
        </span>
      ),
      sorter: (a, b) => (a.pendingAmount ?? 0) - (b.pendingAmount ?? 0),
    },
    {
      title: 'Payment Status',
      dataIndex: 'paymentStatus',
      key: 'paymentStatus',
      width: 140,
      align: 'center',
      render: (status?: string) => (
        <Tag color={getPaymentStatusColor(status)}>{status || 'N/A'}</Tag>
      ),
      filters: [
        { text: 'Paid', value: 'Paid' },
        { text: 'Pending', value: 'Pending' },
        { text: 'Partially Paid', value: 'Partially Paid' },
      ],
      onFilter: (value, record) => record.paymentStatus === value,
    },
    {
      title: 'Prescriptions',
      dataIndex: 'prescriptionCount',
      key: 'prescriptionCount',
      width: 120,
      align: 'center',
      sorter: (a, b) => a.prescriptionCount - b.prescriptionCount,
    },
    {
      title: 'Action',
      key: 'action',
      width: 80,
      align: 'center',
      fixed: 'right',
      render: (_, record) => (
        <Button
          type="link"
          icon={<EyeOutlined />}
          onClick={(e) => {
            e.stopPropagation();
            handleRowClick(record);
          }}
        >
          View
        </Button>
      ),
    },
  ];

  return (
    <Card className={className}>
      {/* Filters Section */}
      <Space direction="vertical" size="middle" style={{ width: '100%', marginBottom: 16 }}>
        <Space wrap>
          <Input
            placeholder="Search patient name, mobile, doctor, procedures..."
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 350 }}
            allowClear
          />

          <RangePicker
            value={dateRange ? [dayjs(dateRange[0]), dayjs(dateRange[1])] : null}
            onChange={(dates) => {
              if (dates && dates[0] && dates[1]) {
                setDateRange([dates[0].format('YYYY-MM-DD'), dates[1].format('YYYY-MM-DD')]);
              } else {
                setDateRange(undefined);
              }
            }}
            format="DD MMM YYYY"
            placeholder={['From Date', 'To Date']}
          />

          {(searchText || patientIdFilter || doctorIdFilter || dateRange) && (
            <Button icon={<ClearOutlined />} onClick={handleClearFilters}>
              Clear Filters
            </Button>
          )}
        </Space>
      </Space>

      {/* Table */}
      <Table<ConsultationListDto>
        columns={columns}
        dataSource={filteredData}
        loading={isLoading}
        rowKey="id"
        pagination={{
          pageSize: 10,
          showSizeChanger: true,
          showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} consultations`,
          pageSizeOptions: ['10', '20', '50', '100'],
        }}
        scroll={{ x: 1500 }}
        onRow={(record) => ({
          onClick: () => handleRowClick(record),
          style: { cursor: 'pointer' },
        })}
        locale={{
          emptyText: error ? 'Failed to load consultations' : 'No consultations found',
        }}
      />
    </Card>
  );
};
