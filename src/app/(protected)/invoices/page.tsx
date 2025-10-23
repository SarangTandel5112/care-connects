'use client';

/**
 * Invoices Page
 * Display billing invoices with tabs for different payment statuses
 */

import React, { useState } from 'react';
import { Card, Tabs, Table, Tag, Button, Descriptions, Space, Typography, Skeleton, Row, Col, Statistic, Alert, Input } from 'antd';
import { DollarOutlined, EyeOutlined, PlusOutlined, CheckCircleOutlined, ClockCircleOutlined, WalletOutlined } from '@ant-design/icons';
import { useInvoices, Invoice, BillingPaymentStatus } from '@/modules/invoice';
import { AddPaymentModal } from '@/modules/invoice/components/AddPaymentModal';
import { useRouter } from 'next/navigation';
import type { ColumnsType } from 'antd/es/table';

const { Title } = Typography;

type TabKey = 'All' | BillingPaymentStatus;

export default function InvoicesPage() {
  const [activeTab, setActiveTab] = useState<TabKey>('All');
  const { data: invoices, isLoading, error, refetch } = useInvoices(activeTab === 'All' ? undefined : (activeTab as BillingPaymentStatus));
  const router = useRouter();
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [isPaymentModalVisible, setIsPaymentModalVisible] = useState(false);

  // Define columns for the invoice table
  const columns: ColumnsType<Invoice> = [
    {
      title: 'Date',
      dataIndex: 'consultationDate',
      key: 'consultationDate',
      render: (date: string) => new Date(date).toLocaleDateString(),
      width: 120,
      sorter: (a, b) => new Date(a.consultationDate).getTime() - new Date(b.consultationDate).getTime(),
      defaultSortOrder: 'descend',
    },
    {
      title: 'Patient Name',
      dataIndex: ['patient', 'fullName'],
      key: 'patientName',
      width: 170,
      ellipsis: true,
      sorter: (a, b) => a.patient.fullName.localeCompare(b.patient.fullName),
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }) => (
        <div style={{ padding: 8 }}>
          <Input
            placeholder="Search patient name"
            value={selectedKeys[0]}
            onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
            onPressEnter={() => confirm()}
            style={{ width: 188, marginBottom: 8, display: 'block' }}
          />
          <Space>
            <Button
              type="primary"
              onClick={() => confirm()}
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
      onFilter: (value, record) =>
        record.patient?.fullName?.toLowerCase()?.includes((value as string).toLowerCase()) ?? false,
    },
    {
      title: 'Phone Number',
      dataIndex: ['patient', 'phoneNumber'],
      key: 'phoneNumber',
      width: 130,
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }) => (
        <div style={{ padding: 8 }}>
          <Input
            placeholder="Search phone"
            value={selectedKeys[0]}
            onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
            onPressEnter={() => confirm()}
            style={{ width: 188, marginBottom: 8, display: 'block' }}
          />
          <Space>
            <Button
              type="primary"
              onClick={() => confirm()}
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
      onFilter: (value, record) =>
        record.patient?.phoneNumber?.toLowerCase()?.includes((value as string).toLowerCase()) ?? false,
    },
    {
      title: 'Clinical Examination',
      dataIndex: 'clinicalExamination',
      key: 'clinicalExamination',
      ellipsis: true,
      width: 200,
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }) => (
        <div style={{ padding: 8 }}>
          <Input
            placeholder="Search examination"
            value={selectedKeys[0]}
            onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
            onPressEnter={() => confirm()}
            style={{ width: 188, marginBottom: 8, display: 'block' }}
          />
          <Space>
            <Button
              type="primary"
              onClick={() => confirm()}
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
      onFilter: (value, record) =>
        record.clinicalExamination?.toLowerCase()?.includes((value as string).toLowerCase()) ?? false,
    },
    {
      title: 'Total Amount',
      dataIndex: 'totalAmount',
      key: 'totalAmount',
      render: (amount: number) => `₹${(amount ?? 0).toFixed(2)}`,
      align: 'right',
      width: 120,
      sorter: (a, b) => (a.totalAmount ?? 0) - (b.totalAmount ?? 0),
    },
    {
      title: 'Pending Amount',
      dataIndex: 'pendingAmount',
      key: 'pendingAmount',
      render: (amount: number) => {
        const safeAmount = amount ?? 0;
        return (
          <span style={{ color: safeAmount > 0 ? '#ff4d4f' : '#52c41a' }}>
            ₹{safeAmount.toFixed(2)}
          </span>
        );
      },
      align: 'right',
      width: 130,
      sorter: (a, b) => (a.pendingAmount ?? 0) - (b.pendingAmount ?? 0),
    },
    {
      title: 'Status',
      dataIndex: 'paymentStatus',
      key: 'paymentStatus',
      render: (status: BillingPaymentStatus) => {
        let color = 'default';
        if (status === BillingPaymentStatus.COMPLETED || status === BillingPaymentStatus.PAID) {
          color = 'success';
        } else if (status === BillingPaymentStatus.PENDING) {
          color = 'warning';
        } else if (status === BillingPaymentStatus.PARTIALLY_PAID || status === BillingPaymentStatus.PARTIAL) {
          color = 'processing';
        }
        return <Tag color={color}>{status}</Tag>;
      },
      width: 120,
      filters: [
        { text: 'Pending', value: BillingPaymentStatus.PENDING },
        { text: 'Partial', value: BillingPaymentStatus.PARTIAL },
        { text: 'Partially Paid', value: BillingPaymentStatus.PARTIALLY_PAID },
        { text: 'Paid', value: BillingPaymentStatus.PAID },
        { text: 'Completed', value: BillingPaymentStatus.COMPLETED },
      ],
      onFilter: (value, record) => record.paymentStatus === value,
    },
    {
      title: 'Actions',
      key: 'actions',
      fixed: 'right',
      width: 220,
      render: (_, record) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => router.push(`/consultations?patientId=${record.patient.id}`)}
          >
            View
          </Button>
          <Button
            type="primary"
            size="small"
            icon={<PlusOutlined />}
            onClick={() => handleAddPayment(record)}
            disabled={record.pendingAmount <= 0}
          >
            Add Payment
          </Button>
        </Space>
      ),
    },
  ];

  // Calculate summary statistics
  const calculateSummary = () => {
    if (!invoices || invoices.length === 0) {
      return {
        totalAmount: 0,
        pendingAmount: 0,
        paidAmount: 0,
        count: 0,
      };
    }

    return invoices.reduce(
      (acc, invoice) => {
        const total = invoice.totalAmount ?? 0;
        const pending = invoice.pendingAmount ?? 0;
        acc.totalAmount += total;
        acc.pendingAmount += pending;
        acc.paidAmount += total - pending;
        acc.count += 1;
        return acc;
      },
      { totalAmount: 0, pendingAmount: 0, paidAmount: 0, count: 0 }
    );
  };

  const summary = calculateSummary();

  // Handle tab change
  const handleTabChange = (key: string) => {
    setActiveTab(key as TabKey);
  };

  // Handle add payment
  const handleAddPayment = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setIsPaymentModalVisible(true);
  };

  // Handle close payment modal
  const handleClosePaymentModal = () => {
    setIsPaymentModalVisible(false);
    setSelectedInvoice(null);
  };

  // Expandable row to show payment details
  const expandedRowRender = (record: Invoice) => {
    const paymentColumns: ColumnsType<any> = [
      {
        title: 'Payment Date',
        dataIndex: 'paymentDate',
        key: 'paymentDate',
        render: (date: string) => new Date(date).toLocaleString(),
      },
      {
        title: 'Amount Paid',
        dataIndex: 'amountPaid',
        key: 'amountPaid',
        render: (amount: number) => `₹${(amount ?? 0).toFixed(2)}`,
      },
      {
        title: 'Mode of Payment',
        dataIndex: 'modeOfPayment',
        key: 'modeOfPayment',
      },
      {
        title: 'Reference',
        dataIndex: 'paymentReference',
        key: 'paymentReference',
        render: (ref: string) => ref || '-',
      },
      {
        title: 'Status',
        dataIndex: 'paymentStatus',
        key: 'paymentStatus',
        render: (status: string) => <Tag color="success">{status}</Tag>,
      },
    ];

    return (
      <div style={{ padding: '16px 0' }}>
        <Title level={5}>Payment History</Title>
        <Descriptions size="small" bordered column={2} style={{ marginBottom: 16 }}>
          <Descriptions.Item label="Consultation Fee">
            ₹{(record.consultationFee ?? 0).toFixed(2)}
          </Descriptions.Item>
          <Descriptions.Item label="Procedure Amount">
            ₹{(record.procedureAmount ?? 0).toFixed(2)}
          </Descriptions.Item>
          <Descriptions.Item label="Other Amount">
            ₹{(record.otherAmount ?? 0).toFixed(2)}
          </Descriptions.Item>
          <Descriptions.Item label="Sub Total">
            ₹{(record.subTotal ?? 0).toFixed(2)}
          </Descriptions.Item>
          <Descriptions.Item label="Discount">
            ₹{(record.discount ?? 0).toFixed(2)}
          </Descriptions.Item>
          <Descriptions.Item label="GST Applied">
            {record.applyGst ? 'Yes' : 'No'}
          </Descriptions.Item>
          {record.applyGst && (
            <Descriptions.Item label="Tax">
              ₹{(record.tax ?? 0).toFixed(2)}
            </Descriptions.Item>
          )}
          <Descriptions.Item label="Total Amount">
            <strong>₹{(record.totalAmount ?? 0).toFixed(2)}</strong>
          </Descriptions.Item>
        </Descriptions>

        {record.payments && record.payments.length > 0 ? (
          <Table
            columns={paymentColumns}
            dataSource={record.payments}
            pagination={false}
            size="small"
            rowKey="id"
          />
        ) : (
          <div style={{ textAlign: 'center', padding: '20px', color: '#999' }}>
            No payments recorded yet
          </div>
        )}
      </div>
    );
  };

  const tabItems = [
    {
      key: 'All',
      label: (
        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <DollarOutlined />
          <span>All Invoices</span>
        </span>
      ),
    },
    {
      key: BillingPaymentStatus.PENDING,
      label: (
        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <DollarOutlined />
          <span>Pending</span>
        </span>
      ),
    },
    {
      key: BillingPaymentStatus.PARTIALLY_PAID,
      label: (
        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <DollarOutlined />
          <span>Partially Paid</span>
        </span>
      ),
    },
    {
      key: BillingPaymentStatus.PAID,
      label: (
        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <DollarOutlined />
          <span>Paid</span>
        </span>
      ),
    },
    {
      key: BillingPaymentStatus.COMPLETED,
      label: (
        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <DollarOutlined />
          <span>Completed</span>
        </span>
      ),
    },
  ];

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="mb-6">
        <Title level={2}>Invoices</Title>
        <p className="text-gray-600">Manage billing and payments</p>
      </div>

      {error && (
        <Alert
          message="Error Loading Invoices"
          description={error instanceof Error ? error.message : 'Failed to load invoices. Please try again.'}
          type="error"
          showIcon
          closable
          style={{ marginBottom: 16 }}
          action={
            <Button size="small" danger onClick={() => refetch()}>
              Retry
            </Button>
          }
        />
      )}

      {/* Summary Statistics */}
      {!isLoading && invoices && invoices.length > 0 && (
        <Row gutter={16} style={{ marginBottom: 24 }}>
          <Col xs={24} sm={12} lg={6}>
            <Card variant="borderless" style={{ background: '#f0f5ff' }}>
              <Statistic
                title="Total Invoices"
                value={summary.count}
                prefix={<WalletOutlined style={{ color: '#1890ff' }} />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card variant="borderless" style={{ background: '#f6ffed' }}>
              <Statistic
                title="Total Amount"
                value={summary.totalAmount}
                precision={2}
                prefix="₹"
                suffix={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card variant="borderless" style={{ background: '#e6f7ff' }}>
              <Statistic
                title="Amount Paid"
                value={summary.paidAmount}
                precision={2}
                prefix="₹"
                valueStyle={{ color: '#13c2c2' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card variant="borderless" style={{ background: '#fff7e6' }}>
              <Statistic
                title="Pending Amount"
                value={summary.pendingAmount}
                precision={2}
                prefix="₹"
                suffix={<ClockCircleOutlined style={{ color: '#fa8c16' }} />}
                valueStyle={{ color: '#fa8c16' }}
              />
            </Card>
          </Col>
        </Row>
      )}

      <Card>
        <Tabs
          activeKey={activeTab}
          items={tabItems}
          onChange={handleTabChange}
          size="large"
        />

        {isLoading ? (
          <Skeleton active paragraph={{ rows: 10 }} />
        ) : (
          <Table
            columns={columns}
            dataSource={invoices || []}
            rowKey="id"
            expandable={{
              expandedRowRender,
              columnWidth: 90,
              expandIcon: ({ expanded, onExpand, record }) =>
                expanded ? (
                  <Button
                    type="link"
                    size="small"
                    onClick={(e) => onExpand(record, e)}
                  >
                    Hide Details
                  </Button>
                ) : (
                  <Button
                    type="link"
                    size="small"
                    onClick={(e) => onExpand(record, e)}
                  >
                    View Details
                  </Button>
                ),
            }}
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showTotal: (total) => `Total ${total} invoices`,
            }}
            scroll={{ x: 1400 }}
            locale={{
              emptyText: `No ${activeTab === 'All' ? '' : activeTab.toLowerCase()} invoices found`,
            }}
          />
        )}
      </Card>

      <AddPaymentModal
        visible={isPaymentModalVisible}
        invoice={selectedInvoice}
        onClose={handleClosePaymentModal}
      />
    </div>
  );
}
