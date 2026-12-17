import { axiosInstance } from '@/services/axiosInstance';

export type PaymentMethod = 'CASH' | 'CARD' | 'BANK_TRANSFER' | 'ONLINE';
export type PaymentStatus = 'PAID' | 'PENDING' | 'FAILED' | 'REFUNDED';

export interface ApiPayment {
  id: string;
  memberId: string;
  subscriptionId: string | null;
  amount: number;
  currency: string;
  method: PaymentMethod;
  status: PaymentStatus;
  reference: string | null;
}

export interface CreatePaymentInput {
  memberId: string;
  subscriptionId: string | null;
  amount: number;
  currency: 'MAD';
  method: PaymentMethod;
  status: PaymentStatus;
  reference?: string;
}

export interface PaymentPage {
  items: ApiPayment[];
  page: number;
  pageSize: number;
  total: number;
}

export const paymentApiService = {
  async list(page: number, pageSize: number): Promise<PaymentPage> {
    const response = await axiosInstance.get<PaymentPage>('/v1/payments', { params: { page, pageSize } });
    return response.data;
  },
  async create(input: CreatePaymentInput): Promise<ApiPayment> {
    const response = await axiosInstance.post<ApiPayment>('/v1/payments', input);
    return response.data;
  },
};
