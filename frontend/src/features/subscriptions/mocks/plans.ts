import { DEFAULT_CURRENCY } from '@/shared/domain/currency';
import type { SubscriptionPlan } from '../types/subscriptionPlan';

export const mockSubscriptionPlans: SubscriptionPlan[] = [
  {
    id: 'plan-monthly-001',
    name: 'Fitness mensuel',
    durationDays: 30,
    price: 300,
    currency: DEFAULT_CURRENCY,
    features: ['Accès salle', 'Cours collectifs'],
    active: true,
  },
  {
    id: 'plan-quarterly-001',
    name: 'Fitness trimestriel',
    durationDays: 90,
    price: 800,
    currency: DEFAULT_CURRENCY,
    features: ['Accès salle', 'Cours collectifs', 'Bilan de départ'],
    active: true,
  },
  {
    id: 'plan-semester-001',
    name: 'Fitness semestriel',
    durationDays: 180,
    price: 1200,
    currency: DEFAULT_CURRENCY,
    features: ['Accès salle', 'Cours collectifs', 'Suivi trimestriel'],
    active: true,
  },
  {
    id: 'plan-annual-001',
    name: 'Fitness annuel',
    durationDays: 365,
    price: 1800,
    currency: DEFAULT_CURRENCY,
    features: ['Accès salle', 'Cours collectifs', 'Bilan trimestriel'],
    active: true,
  },
];
