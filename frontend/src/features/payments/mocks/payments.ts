import { DEFAULT_CURRENCY } from '@/shared/domain/currency';
import type { Payment } from '../types/payment';

export const mockPayments: Payment[] = [
  { id: 'payment-demo-001', subscriptionId: 'subscription-demo-001', amount: 1800, currency: DEFAULT_CURRENCY, method: 'CARD', status: 'PAID', reference: 'DEMO-CARD-0001', paidAt: '2026-01-15T10:15:00+01:00' },
  { id: 'payment-demo-002', subscriptionId: 'subscription-demo-002', amount: 800, currency: DEFAULT_CURRENCY, method: 'CASH', status: 'PAID', reference: 'DEMO-CASH-0002', paidAt: '2026-11-08T11:00:00+01:00' },
  { id: 'payment-demo-003', subscriptionId: 'subscription-demo-003', amount: 300, currency: DEFAULT_CURRENCY, method: 'ONLINE', status: 'PAID', reference: 'DEMO-ONLINE-0003', paidAt: '2026-12-01T09:30:00+01:00' },
  { id: 'payment-demo-004', subscriptionId: 'subscription-demo-004', amount: 1800, currency: DEFAULT_CURRENCY, method: 'BANK_TRANSFER', status: 'PAID', reference: 'DEMO-TRANSFER-0004', paidAt: '2026-05-22T13:10:00+01:00' },
  { id: 'payment-demo-005', subscriptionId: 'subscription-demo-005', amount: 1200, currency: DEFAULT_CURRENCY, method: 'CARD', status: 'PAID', reference: 'DEMO-CARD-0005', paidAt: '2026-08-01T10:40:00+01:00' },
  { id: 'payment-demo-006', subscriptionId: 'subscription-demo-006', amount: 800, currency: DEFAULT_CURRENCY, method: 'CASH', status: 'PAID', reference: 'DEMO-CASH-0006', paidAt: '2026-11-18T17:05:00+01:00' },
  { id: 'payment-demo-007', subscriptionId: 'subscription-demo-007', amount: 300, currency: DEFAULT_CURRENCY, method: 'ONLINE', status: 'PENDING', reference: 'DEMO-ONLINE-0007', paidAt: null },
  { id: 'payment-demo-008', subscriptionId: 'subscription-demo-008', amount: 800, currency: DEFAULT_CURRENCY, method: 'CARD', status: 'PENDING', reference: 'DEMO-CARD-0008', paidAt: null },
  { id: 'payment-demo-009', subscriptionId: 'subscription-demo-009', amount: 1800, currency: DEFAULT_CURRENCY, method: 'BANK_TRANSFER', status: 'PAID', reference: 'DEMO-TRANSFER-0009', paidAt: '2024-12-20T12:00:00+01:00' },
  { id: 'payment-demo-010', subscriptionId: 'subscription-demo-010', amount: 800, currency: DEFAULT_CURRENCY, method: 'CASH', status: 'PAID', reference: 'DEMO-CASH-0010', paidAt: '2025-07-01T10:05:00+01:00' },
  { id: 'payment-demo-011', subscriptionId: 'subscription-demo-006', amount: 800, currency: DEFAULT_CURRENCY, method: 'CARD', status: 'FAILED', reference: 'DEMO-CARD-0011', paidAt: null },
  { id: 'payment-demo-012', subscriptionId: 'subscription-demo-002', amount: 150, currency: DEFAULT_CURRENCY, method: 'ONLINE', status: 'REFUNDED', reference: 'DEMO-REFUND-0012', paidAt: '2026-12-04T15:20:00+01:00' },
];
