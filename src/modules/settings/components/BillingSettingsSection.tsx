/**
 * Billing & Payment Settings Section
 * Manages billing and payment configuration
 * Features:
 * - Currency selection
 * - Tax settings (GST, Service charge)
 * - Invoice prefix
 * - Payment methods
 * - Bank account details
 * - Payment gateway integration
 */

'use client';

import React from 'react';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import { Card, Row, Col, Input, InputNumber, Select, Checkbox } from 'antd';
import { SaveOutlined, DollarOutlined } from '@ant-design/icons';
import { Button } from '@/components/ui';
import { useClinicSettings, useUpdateClinicSettings } from '../hooks/useClinicSettings';
import type { BillingSettingsFormValues } from '../types/settings.types';
import { PaymentMethod, PaymentGateway } from '../types/settings.types';

const { Option } = Select;

const validationSchema = Yup.object({
  defaultCurrency: Yup.string().required('Currency is required'),
  gstPercentage: Yup.number().min(0).max(100),
  serviceChargePercentage: Yup.number().min(0).max(100),
});

const CURRENCIES = [
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
];

const PAYMENT_METHODS = [
  PaymentMethod.CASH,
  PaymentMethod.CARD,
  PaymentMethod.UPI,
  PaymentMethod.ONLINE,
];

export const BillingSettingsSection: React.FC = () => {
  const { data: settings, isLoading } = useClinicSettings();
  const updateSettings = useUpdateClinicSettings();

  const initialValues: BillingSettingsFormValues = {
    defaultCurrency: settings?.defaultCurrency || 'INR',
    gstPercentage: settings?.gstPercentage || 0,
    serviceChargePercentage: settings?.serviceChargePercentage || 0,
    invoicePrefix: settings?.invoicePrefix || 'INV',
    paymentMethods: settings?.paymentMethods || [],
    bankAccountName: settings?.bankAccountName || '',
    bankIfscCode: settings?.bankIfscCode || '',
    bankAccountNumber: settings?.bankAccountNumber || '',
    paymentGateway: settings?.paymentGateway || '',
  };

  const handleSubmit = async (values: BillingSettingsFormValues) => {
    try {
      // Ensure numeric fields are actually numbers, not strings
      const payload = {
        ...values,
        gstPercentage: Number(values.gstPercentage) || 0,
        serviceChargePercentage: Number(values.serviceChargePercentage) || 0,
      };
      await updateSettings.mutateAsync(payload);
    } catch (error) {
      console.error('Failed to update billing settings:', error);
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
          Billing & Payment Settings
        </h1>
        <p className="text-gray-600 mt-1">
          Configure billing, tax, and payment options for your clinic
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
              {/* Currency & Tax Settings */}
              <Card className="shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Currency & Tax Settings
                </h3>

                <Row gutter={16}>
                  <Col xs={24} md={8} className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Default Currency <span className="text-red-500">*</span>
                    </label>
                    <Select
                      value={values.defaultCurrency}
                      onChange={(value) => setFieldValue('defaultCurrency', value)}
                      className="w-full"
                    >
                      {CURRENCIES.map((curr) => (
                        <Option key={curr.code} value={curr.code}>
                          {curr.symbol} - {curr.name} ({curr.code})
                        </Option>
                      ))}
                    </Select>
                  </Col>

                  <Col xs={24} md={8} className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      GST Percentage (%)
                    </label>
                    <InputNumber
                      value={values.gstPercentage}
                      onChange={(value) => setFieldValue('gstPercentage', value || 0)}
                      min={0}
                      max={100}
                      className="w-full"
                      placeholder="18"
                    />
                  </Col>

                  <Col xs={24} md={8} className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Service Charge (%)
                    </label>
                    <InputNumber
                      value={values.serviceChargePercentage}
                      onChange={(value) =>
                        setFieldValue('serviceChargePercentage', value || 0)
                      }
                      min={0}
                      max={100}
                      className="w-full"
                      placeholder="5"
                    />
                  </Col>

                  <Col xs={24} md={12} className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Invoice Prefix
                    </label>
                    <Input
                      value={values.invoicePrefix}
                      onChange={(e) =>
                        setFieldValue('invoicePrefix', e.target.value)
                      }
                      placeholder="INV"
                      maxLength={10}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Example: INV-2024-001
                    </p>
                  </Col>
                </Row>
              </Card>

              {/* Payment Methods */}
              <Card className="shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Accepted Payment Methods
                </h3>

                <Checkbox.Group
                  value={values.paymentMethods}
                  onChange={(checkedValues) =>
                    setFieldValue('paymentMethods', checkedValues)
                  }
                >
                  <Row gutter={[16, 16]}>
                    {PAYMENT_METHODS.map((method) => (
                      <Col xs={12} sm={6} key={method}>
                        <Checkbox value={method}>{method}</Checkbox>
                      </Col>
                    ))}
                  </Row>
                </Checkbox.Group>
              </Card>

              {/* Bank Details */}
              <Card className="shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Bank Account Details
                </h3>

                <Row gutter={16}>
                  <Col xs={24} md={12} className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Account Holder Name
                    </label>
                    <Input
                      value={values.bankAccountName}
                      onChange={(e) =>
                        setFieldValue('bankAccountName', e.target.value)
                      }
                      placeholder="Enter account holder name"
                    />
                  </Col>

                  <Col xs={24} md={12} className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Account Number
                    </label>
                    <Input
                      value={values.bankAccountNumber}
                      onChange={(e) =>
                        setFieldValue('bankAccountNumber', e.target.value)
                      }
                      placeholder="Enter account number"
                    />
                  </Col>

                  <Col xs={24} md={12} className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      IFSC Code
                    </label>
                    <Input
                      value={values.bankIfscCode}
                      onChange={(e) =>
                        setFieldValue('bankIfscCode', e.target.value)
                      }
                      placeholder="Enter IFSC code"
                      maxLength={11}
                    />
                  </Col>
                </Row>
              </Card>

              {/* Payment Gateway */}
              <Card className="shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  <DollarOutlined className="mr-2" />
                  Payment Gateway Integration
                </h3>

                <Row gutter={16}>
                  <Col xs={24} md={12} className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Payment Gateway
                    </label>
                    <Select
                      value={values.paymentGateway || undefined}
                      onChange={(value) => setFieldValue('paymentGateway', value)}
                      placeholder="Select payment gateway"
                      className="w-full"
                      allowClear
                    >
                      <Option value={PaymentGateway.RAZORPAY}>
                        Razorpay
                      </Option>
                      <Option value={PaymentGateway.STRIPE}>Stripe</Option>
                    </Select>
                    <p className="text-xs text-gray-500 mt-1">
                      Choose your preferred payment gateway for online payments
                    </p>
                  </Col>
                </Row>
              </Card>

              {/* Actions */}
              <div className="flex justify-end pt-4 border-t">
                <Button
                  type="submit"
                  loading={updateSettings.isPending}
                  icon={<SaveOutlined />}
                >
                  Save Billing Settings
                </Button>
              </div>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

BillingSettingsSection.displayName = 'BillingSettingsSection';
