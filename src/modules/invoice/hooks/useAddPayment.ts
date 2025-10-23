import { useMutation, useQueryClient } from '@tanstack/react-query';
import Axios from '@/setup/axios';
import { message } from 'antd';

export interface AddPaymentData {
  amountPaid: number;
  modeOfPayment: string;
  paymentReference?: string;
  notes?: string;
}

/**
 * Hook to add a payment to a consultation/invoice
 */
export const useAddPayment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      consultationId,
      paymentData,
    }: {
      consultationId: string;
      paymentData: AddPaymentData;
    }) => {
      const response = await Axios.post(
        `/consultations/${consultationId}/payments`,
        paymentData
      );
      return response.data.data;
    },
    onSuccess: () => {
      // Invalidate invoice queries to refresh the list
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['invoice'] });
      message.success('Payment added successfully!');
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message || 'Failed to add payment. Please try again.';
      message.error(errorMessage);
    },
  });
};
