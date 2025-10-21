/**
 * Billing & Payments Tab Component
 * Displays financial summary with bills organized by consultation
 * Each bill shows detailed breakdown and associated payments
 */

import React, { useState } from 'react';
import {
  Card,
  Row,
  Col,
  Table,
  Tag,
  Alert,
  Spin,
  Empty,
  Statistic,
  Button,
  Descriptions,
  Modal,
  Form,
  Input,
  Select,
  InputNumber,
  message,
} from 'antd';
import {
  DollarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  WarningOutlined,
  PlusOutlined,
  DownOutlined,
  UpOutlined,
} from '@ant-design/icons';
import { useConsultations, useAddPayment } from '@/modules/consultation/hooks/useConsultations';
import { formatDate } from '../../utils/avatarUtils';
import { PaymentStatus } from '@/modules/consultation/types/consultation.types';
import type { Consultation } from '@/modules/consultation/types/consultation.types';

const { Option } = Select;

interface BillingTabProps {
  patientId: string;
}

interface PaymentFormValues {
  amountPaid: number;
  modeOfPayment: string;
  paymentReference?: string;
  notes?: string;
}

export const BillingTab: React.FC<BillingTabProps> = ({ patientId }) => {
  const [expandedRows, setExpandedRows] = useState<string[]>([]);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [selectedConsultation, setSelectedConsultation] = useState<Consultation | null>(null);
  const [form] = Form.useForm();

  // Fetch consultations with billing info
  const { data: consultations, isLoading, isError } = useConsultations({ patientId });
  const addPayment = useAddPayment();

  // Loading state
  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Spin size="large" tip="Loading billing information..." />
      </div>
    );
  }

  // Error state
  if (isError) {
    return (
      <Alert
        message="Error Loading Billing Data"
        description="Failed to load billing information. Please try again."
        type="error"
        showIcon
        className="mb-4"
      />
    );
  }

  // Empty state
  if (!consultations || consultations.length === 0) {
    return (
      <div className="py-12">
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="No billing records found for this patient"
        />
      </div>
    );
  }

  // Calculate totals
  const totalBilled = consultations.reduce((sum, c) => sum + (Number(c.billing?.totalAmount) || 0), 0);
  const totalPending = consultations.reduce((sum, c) => sum + (Number(c.billing?.pendingAmount) || 0), 0);
  const totalPaid = totalBilled - totalPending;

  // Get payment status color
  const getPaymentStatusColor = (status?: PaymentStatus) => {
    switch (status) {
      case PaymentStatus.PAID:
        return 'success';
      case PaymentStatus.PENDING:
        return 'warning';
      case PaymentStatus.PARTIALLY_PAID:
        return 'processing';
      case PaymentStatus.FAILED:
        return 'error';
      default:
        return 'default';
    }
  };

  // Handle row expand/collapse
  const handleRowExpand = (consultationId: string) => {
    setExpandedRows((prev) =>
      prev.includes(consultationId)
        ? prev.filter((id) => id !== consultationId)
        : [...prev, consultationId]
    );
  };

  // Handle add payment click
  const handleAddPayment = (consultation: Consultation) => {
    setSelectedConsultation(consultation);
    const pendingAmount = Number(consultation.billing?.pendingAmount) || 0;
    form.setFieldsValue({
      amountPaid: pendingAmount,
      modeOfPayment: 'Cash',
      paymentReference: '',
      notes: '',
    });
    setPaymentModalOpen(true);
  };

  // Handle payment form submit
  const handlePaymentSubmit = async (values: PaymentFormValues) => {
    try {
      await addPayment.mutateAsync({
        consultationId: selectedConsultation!.id,
        data: values,
      });

      setPaymentModalOpen(false);
      form.resetFields();
      setSelectedConsultation(null);
    } catch (error) {
      console.error('Failed to add payment:', error);
      message.error('Failed to add payment. Please try again.');
    }
  };

  // Expandable row content
  const expandedRowRender = (consultation: Consultation) => {
    const billing = consultation.billing;
    const payments = billing?.payments || [];
    const totalAmount = Number(billing?.totalAmount) || 0;
    const pendingAmount = Number(billing?.pendingAmount) || 0;
    const paidAmount = totalAmount - pendingAmount;

    return (
      <div className="bg-gray-50 p-6 rounded-lg space-y-6">
        {/* Billing Breakdown */}
        <div>
          <h4 className="text-base font-semibold text-gray-800 mb-3 flex items-center">
            <DollarOutlined className="mr-2 text-blue-600" />
            Billing Details
          </h4>
          <Descriptions bordered size="small" column={2}>
            <Descriptions.Item label="Consultation Fee">
              ₹{Number(billing?.consultationFee || 0).toFixed(2)}
            </Descriptions.Item>
            <Descriptions.Item label="Procedures">
              ₹{Number(billing?.procedureAmount || 0).toFixed(2)}
            </Descriptions.Item>
            <Descriptions.Item label="Other Charges">
              ₹{Number(billing?.otherAmount || 0).toFixed(2)}
            </Descriptions.Item>
            <Descriptions.Item label="Discount">
              ₹{Number(billing?.discount || 0).toFixed(2)}
            </Descriptions.Item>
            <Descriptions.Item label="GST (18%)">
              {billing?.applyGst ? `₹${((totalAmount - Number(billing?.discount || 0)) * 0.18).toFixed(2)}` : 'N/A'}
            </Descriptions.Item>
            <Descriptions.Item label="Total Amount">
              <span className="font-bold text-lg text-blue-600">₹{totalAmount.toFixed(2)}</span>
            </Descriptions.Item>
          </Descriptions>
        </div>

        {/* Payments for this consultation */}
        <div>
          <div className="flex justify-between items-center mb-3">
            <h4 className="text-base font-semibold text-gray-800 flex items-center">
              <CheckCircleOutlined className="mr-2 text-green-600" />
              Payments ({payments.length})
            </h4>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              size="small"
              onClick={() => handleAddPayment(consultation)}
            >
              Add Payment
            </Button>
          </div>

          {payments.length > 0 ? (
            <Table
              dataSource={payments}
              rowKey={(record) => record.id || ''}
              size="small"
              pagination={false}
              columns={[
                {
                  title: 'Date',
                  key: 'date',
                  width: 120,
                  render: () => formatDate(consultation.createdAt),
                },
                {
                  title: 'Amount',
                  dataIndex: 'amountPaid',
                  key: 'amountPaid',
                  width: 120,
                  align: 'right' as const,
                  render: (amount: number) => (
                    <span className="font-semibold text-green-700">₹{Number(amount || 0).toFixed(2)}</span>
                  ),
                },
                {
                  title: 'Payment Method',
                  dataIndex: 'modeOfPayment',
                  key: 'modeOfPayment',
                  width: 140,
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
                  width: 120,
                  render: (status: PaymentStatus) => (
                    <Tag color={getPaymentStatusColor(status)}>{status || 'Completed'}</Tag>
                  ),
                },
              ]}
              summary={() => (
                <Table.Summary>
                  <Table.Summary.Row className="bg-green-50">
                    <Table.Summary.Cell index={0}>
                      <strong>Total Paid:</strong>
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={1} align="right">
                      <strong className="text-green-700">₹{paidAmount.toFixed(2)}</strong>
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={2} colSpan={3} />
                  </Table.Summary.Row>
                  {pendingAmount > 0 && (
                    <Table.Summary.Row className="bg-orange-50">
                      <Table.Summary.Cell index={0}>
                        <strong>Pending:</strong>
                      </Table.Summary.Cell>
                      <Table.Summary.Cell index={1} align="right">
                        <strong className="text-orange-600">₹{pendingAmount.toFixed(2)}</strong>
                      </Table.Summary.Cell>
                      <Table.Summary.Cell index={2} colSpan={3} />
                    </Table.Summary.Row>
                  )}
                </Table.Summary>
              )}
            />
          ) : (
            <div className="bg-white p-4 rounded border border-gray-200">
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="No payments recorded for this bill"
              />
            </div>
          )}
        </div>
      </div>
    );
  };

  // Main bills table columns
  const billsColumns = [
    {
      title: '',
      key: 'expand',
      width: 50,
      render: (_: unknown, record: Consultation) => (
        <Button
          type="text"
          size="small"
          icon={expandedRows.includes(record.id) ? <UpOutlined /> : <DownOutlined />}
          onClick={() => handleRowExpand(record.id)}
        />
      ),
    },
    {
      title: 'Date',
      key: 'date',
      width: 120,
      render: (_: unknown, record: Consultation) => formatDate(record.createdAt),
    },
    {
      title: 'Consultation ID',
      dataIndex: 'id',
      key: 'id',
      width: 150,
      render: (id: string) => <span className="font-mono text-xs">{id.slice(0, 8)}</span>,
    },
    {
      title: 'Doctor',
      key: 'doctor',
      width: 200,
      render: (_: unknown, record: Consultation) =>
        record.doctor
          ? `Dr. ${record.doctor.fullName}`
          : 'Not specified',
    },
    {
      title: 'Total Amount',
      key: 'totalAmount',
      width: 140,
      align: 'right' as const,
      render: (_: unknown, record: Consultation) => {
        const total = Number(record.billing?.totalAmount) || 0;
        return <span className="font-semibold text-lg">₹{total.toFixed(2)}</span>;
      },
    },
    {
      title: 'Paid',
      key: 'paid',
      width: 130,
      align: 'right' as const,
      render: (_: unknown, record: Consultation) => {
        const total = Number(record.billing?.totalAmount) || 0;
        const pending = Number(record.billing?.pendingAmount) || 0;
        const paid = total - pending;
        return <span className="text-green-700 font-semibold">₹{paid.toFixed(2)}</span>;
      },
    },
    {
      title: 'Pending',
      key: 'pending',
      width: 130,
      align: 'right' as const,
      render: (_: unknown, record: Consultation) => {
        const pending = Number(record.billing?.pendingAmount) || 0;
        return (
          <span className={`font-semibold ${pending > 0 ? 'text-orange-600' : 'text-green-600'}`}>
            ₹{pending.toFixed(2)}
          </span>
        );
      },
    },
    {
      title: 'Status',
      key: 'status',
      width: 140,
      render: (_: unknown, record: Consultation) => (
        <Tag color={getPaymentStatusColor(record.billing?.paymentStatus)}>
          {record.billing?.paymentStatus || 'Unknown'}
        </Tag>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Financial Summary Cards */}
      <Row gutter={[16, 16]}>
        <Col xs={24} md={8}>
          <Card className="shadow-sm hover:shadow-md transition-shadow border-l-4 border-l-blue-500">
            <Statistic
              title="Total Billed"
              value={totalBilled}
              prefix={<DollarOutlined className="text-blue-600" />}
              valueStyle={{ color: '#1890ff' }}
              precision={2}
              suffix="₹"
            />
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card className="shadow-sm hover:shadow-md transition-shadow border-l-4 border-l-green-500">
            <Statistic
              title="Total Paid"
              value={totalPaid}
              prefix={<CheckCircleOutlined className="text-green-600" />}
              valueStyle={{ color: '#52c41a' }}
              precision={2}
              suffix="₹"
            />
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card className="shadow-sm hover:shadow-md transition-shadow border-l-4 border-l-orange-500">
            <Statistic
              title="Pending Amount"
              value={totalPending}
              prefix={
                totalPending > 0 ? (
                  <WarningOutlined className="text-orange-600" />
                ) : (
                  <CheckCircleOutlined className="text-green-600" />
                )
              }
              valueStyle={{ color: totalPending > 0 ? '#fa8c16' : '#52c41a' }}
              precision={2}
              suffix="₹"
            />
          </Card>
        </Col>
      </Row>

      {/* Pending Amount Alert */}
      {totalPending > 0 && (
        <Alert
          message="Pending Payment"
          description={`This patient has a pending amount of ₹${totalPending.toFixed(2)} to be paid.`}
          type="warning"
          showIcon
          icon={<ClockCircleOutlined />}
        />
      )}

      {/* Bills Table with Expandable Rows */}
      <Card
        title={
          <span className="text-lg font-semibold">
            <DollarOutlined className="mr-2" />
            Bills & Payments by Consultation
          </span>
        }
        className="shadow-sm"
      >
        <Table
          dataSource={consultations}
          columns={billsColumns}
          rowKey="id"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `Total ${total} bills`,
          }}
          expandable={{
            expandedRowKeys: expandedRows,
            expandedRowRender,
            onExpand: (expanded, record) => {
              if (expanded) {
                handleRowExpand(record.id);
              } else {
                handleRowExpand(record.id);
              }
            },
            expandIcon: () => null, // Hide default expand icon as we have custom button
          }}
          scroll={{ x: 1000 }}
          size="middle"
          rowClassName={(record) => {
            const pending = Number(record.billing?.pendingAmount) || 0;
            return pending > 0 ? 'bg-orange-50' : '';
          }}
        />
      </Card>

      {/* Add Payment Modal */}
      <Modal
        title={
          <div className="flex items-center gap-2">
            <PlusOutlined className="text-green-600" />
            <span>Add Payment</span>
          </div>
        }
        open={paymentModalOpen}
        onCancel={() => {
          setPaymentModalOpen(false);
          form.resetFields();
          setSelectedConsultation(null);
        }}
        footer={null}
        width={600}
      >
        {selectedConsultation && (
          <div className="mb-4 bg-blue-50 p-4 rounded border border-blue-200">
            <p className="text-sm text-gray-700 mb-1">
              <strong>Consultation:</strong> {formatDate(selectedConsultation.createdAt)}
            </p>
            <p className="text-sm text-gray-700 mb-1">
              <strong>Doctor:</strong> Dr. {selectedConsultation.doctor?.fullName || 'Unknown'}
            </p>
            <p className="text-sm text-gray-700">
              <strong>Pending Amount:</strong>{' '}
              <span className="text-orange-600 font-bold">
                ₹{Number(selectedConsultation.billing?.pendingAmount || 0).toFixed(2)}
              </span>
            </p>
          </div>
        )}

        <Form form={form} layout="vertical" onFinish={handlePaymentSubmit}>
          <Form.Item
            label="Amount"
            name="amountPaid"
            rules={[
              { required: true, message: 'Please enter payment amount' },
              {
                type: 'number',
                min: 0.01,
                message: 'Amount must be greater than 0',
              },
              ...(Number(selectedConsultation?.billing?.pendingAmount || 0) > 0
                ? [
                    {
                      type: 'number' as const,
                      max: Number(selectedConsultation?.billing?.pendingAmount || 0),
                      message: `Amount cannot exceed pending amount of ₹${Number(
                        selectedConsultation?.billing?.pendingAmount || 0
                      ).toFixed(2)}`,
                    },
                  ]
                : []),
            ]}
          >
            <InputNumber
              style={{ width: '100%' }}
              prefix="₹"
              placeholder="Enter amount"
              precision={2}
              size="large"
            />
          </Form.Item>

          <Form.Item
            label="Payment Method"
            name="modeOfPayment"
            rules={[{ required: true, message: 'Please select payment method' }]}
          >
            <Select placeholder="Select payment method" size="large">
              <Option value="Cash">Cash</Option>
              <Option value="Card">Card</Option>
              <Option value="UPI">UPI</Option>
              <Option value="Net Banking">Net Banking</Option>
              <Option value="Cheque">Cheque</Option>
            </Select>
          </Form.Item>

          <Form.Item label="Reference Number" name="paymentReference">
            <Input placeholder="Transaction ID / Cheque number (optional)" size="large" />
          </Form.Item>

          <Form.Item label="Notes" name="notes">
            <Input.TextArea rows={3} placeholder="Additional notes (optional)" />
          </Form.Item>

          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button
              onClick={() => {
                setPaymentModalOpen(false);
                form.resetFields();
                setSelectedConsultation(null);
              }}
            >
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              icon={<CheckCircleOutlined />}
              loading={addPayment.isPending}
            >
              Add Payment
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

BillingTab.displayName = 'BillingTab';
