'use client';

import React from 'react';
import { Modal, Form, Input, InputNumber, Select, Row, Col } from 'antd';
import { Invoice } from '../types/invoice.types';
import { useAddPayment, AddPaymentData } from '../hooks/useAddPayment';

const { Option } = Select;
const { TextArea } = Input;

interface AddPaymentModalProps {
  visible: boolean;
  invoice: Invoice | null;
  onClose: () => void;
}

const PAYMENT_MODES = ['Cash', 'Card', 'UPI', 'Net Banking', 'Cheque', 'Other'];

export const AddPaymentModal: React.FC<AddPaymentModalProps> = ({
  visible,
  invoice,
  onClose,
}) => {
  const [form] = Form.useForm();
  const addPayment = useAddPayment();

  const handleSubmit = async (values: AddPaymentData) => {
    if (!invoice) return;

    try {
      await addPayment.mutateAsync({
        consultationId: invoice.consultationId,
        paymentData: values,
      });
      form.resetFields();
      onClose();
    } catch (error) {
      // Error is handled by the mutation hook
    }
  };

  const handleCancel = () => {
    form.resetFields();
    onClose();
  };

  return (
    <Modal
      title="Add Payment"
      open={visible}
      onOk={() => form.submit()}
      onCancel={handleCancel}
      confirmLoading={addPayment.isPending}
      width={600}
      okText="Add Payment"
      cancelText="Cancel"
    >
      {invoice && (
        <>
          <div className="mb-4 p-3 bg-gray-50 rounded">
            <Row gutter={16}>
              <Col span={12}>
                <div className="text-sm">
                  <strong>Patient:</strong> {invoice.patient.fullName}
                </div>
              </Col>
              <Col span={12}>
                <div className="text-sm">
                  <strong>Invoice Date:</strong>{' '}
                  {new Date(invoice.consultationDate).toLocaleDateString()}
                </div>
              </Col>
            </Row>
            <Row gutter={16} className="mt-2">
              <Col span={12}>
                <div className="text-sm">
                  <strong>Total Amount:</strong> ₹{invoice.totalAmount.toFixed(2)}
                </div>
              </Col>
              <Col span={12}>
                <div className="text-sm text-red-600">
                  <strong>Pending Amount:</strong> ₹{invoice.pendingAmount.toFixed(2)}
                </div>
              </Col>
            </Row>
          </div>

          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            initialValues={{
              amountPaid: invoice.pendingAmount,
              modeOfPayment: 'Cash',
            }}
          >
            <Form.Item
              label="Amount to Pay"
              name="amountPaid"
              rules={[
                { required: true, message: 'Please enter the payment amount' },
                {
                  type: 'number',
                  min: 0.01,
                  message: 'Amount must be greater than 0',
                },
                {
                  type: 'number',
                  max: invoice.pendingAmount,
                  message: `Amount cannot exceed pending amount of ₹${invoice.pendingAmount.toFixed(2)}`,
                },
              ]}
            >
              <InputNumber
                style={{ width: '100%' }}
                prefix="₹"
                placeholder="Enter amount"
                min={0}
                max={invoice.pendingAmount}
                precision={2}
                size="large"
              />
            </Form.Item>

            <Form.Item
              label="Mode of Payment"
              name="modeOfPayment"
              rules={[
                { required: true, message: 'Please select a payment mode' },
              ]}
            >
              <Select placeholder="Select payment mode" size="large">
                {PAYMENT_MODES.map((mode) => (
                  <Option key={mode} value={mode}>
                    {mode}
                  </Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              label="Payment Reference"
              name="paymentReference"
              help="Transaction ID, Cheque number, etc. (Optional)"
            >
              <Input
                placeholder="Enter reference number"
                size="large"
              />
            </Form.Item>

            <Form.Item
              label="Notes"
              name="notes"
              help="Any additional notes about this payment (Optional)"
            >
              <TextArea
                rows={3}
                placeholder="Enter any notes"
              />
            </Form.Item>
          </Form>
        </>
      )}
    </Modal>
  );
};
