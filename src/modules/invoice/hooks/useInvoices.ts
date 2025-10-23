import { useQuery } from '@tanstack/react-query';
import Axios from '@/setup/axios';
import { Invoice, PaymentStatus } from '../types/invoice.types';

/**
 * Fetch all invoices with optional payment status filter
 */
export const useInvoices = (paymentStatus?: PaymentStatus) => {
  return useQuery<Invoice[]>({
    queryKey: ['invoices', paymentStatus],
    queryFn: async () => {
      const params = paymentStatus ? { paymentStatus } : {};
      const response = await Axios.get('/billing/invoices', { params });
      return response.data.data;
    },
  });
};

/**
 * Fetch a single invoice by ID
 */
export const useInvoice = (invoiceId: string | null) => {
  return useQuery<Invoice>({
    queryKey: ['invoice', invoiceId],
    queryFn: async () => {
      if (!invoiceId) throw new Error('Invoice ID is required');
      const response = await Axios.get(`/billing/invoices/${invoiceId}`);
      return response.data.data;
    },
    enabled: !!invoiceId,
  });
};
