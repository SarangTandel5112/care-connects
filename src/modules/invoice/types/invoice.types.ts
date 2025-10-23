/**
 * Payment status enum for billing invoices
 * These represent the overall status of a billing record
 * Must match backend enum in src/constants/payment-status.enum.ts
 */
export enum BillingPaymentStatus {
  PENDING = 'Pending',
  PARTIAL = 'Partial',
  PARTIALLY_PAID = 'Partially Paid',
  PAID = 'Paid',
  COMPLETED = 'Completed',
}

/**
 * Payment status enum for individual payment transactions
 * These represent the status of a single payment
 */
export enum PaymentTransactionStatus {
  PENDING = 'Pending',
  PAID = 'Paid',
  PARTIALLY_PAID = 'Partially Paid',
  FAILED = 'Failed',
  REFUNDED = 'Refunded',
  CANCELLED = 'Cancelled',
  PROCESSING = 'Processing',
  DECLINED = 'Declined',
  ON_HOLD = 'On Hold',
  VOIDED = 'Voided',
  DISPUTED = 'Disputed',
}

// Legacy type for backward compatibility
export type PaymentStatus = BillingPaymentStatus;

export interface PatientInfo {
  id: string;
  fullName: string;
  phoneNumber: string;
}

export interface PaymentDetails {
  id: string;
  amountPaid: number;
  modeOfPayment: string;
  paymentReference?: string;
  paymentDate: Date | string;
  paymentStatus: string;
}

export interface Invoice {
  id: string;
  consultationId: string;
  consultationDate: Date | string;
  patient: PatientInfo;
  clinicalExamination: string;
  consultationFee: number;
  otherAmount: number;
  procedureAmount: number;
  subTotal: number;
  discount: number;
  applyGst: boolean;
  tax: number;
  totalAmount: number;
  pendingAmount: number;
  paymentStatus: BillingPaymentStatus;
  payments: PaymentDetails[];
  createdAt: Date | string;
  updatedAt: Date | string;
}
