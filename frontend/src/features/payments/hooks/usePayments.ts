import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { paymentApiService } from '../services/paymentApiService';
import type { CreatePaymentInput } from '../services/paymentApiService';

export const paymentKeys = { all: ['admin-payments'] as const, list: (page: number, pageSize: number) => ['admin-payments', page, pageSize] as const };

export function usePayments(page: number, pageSize: number) {
  return useQuery({ queryKey: paymentKeys.list(page, pageSize), queryFn: () => paymentApiService.list(page, pageSize) });
}

export function useCreatePayment() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: CreatePaymentInput) => paymentApiService.create(input),
    onSuccess: async () => client.invalidateQueries({ queryKey: paymentKeys.all }),
  });
}
