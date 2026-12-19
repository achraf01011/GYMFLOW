import type { Currency } from '@/shared/domain/currency';

export interface SubscriptionPlan {
  id: string;
  name: string;
  durationDays: number;
  price: number;
  currency: Currency;
  features: string[];
  active: boolean;
}
