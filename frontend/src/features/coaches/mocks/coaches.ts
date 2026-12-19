import type { Coach } from '../types/coach';

export const mockCoaches: Coach[] = [
  {
    id: 'coach-demo-001',
    userId: 'mock-coach-001',
    locationId: '10000000-0000-4000-8000-000000000001',
    specialties: ['Cross-training', 'Préparation physique'],
    status: 'ACTIVE',
    hiredAt: '2023-04-10T09:00:00+01:00',
  },
  {
    id: 'coach-demo-002',
    userId: 'mock-coach-002',
    locationId: '10000000-0000-4000-8000-000000000001',
    specialties: ['Yoga', 'Mobilité'],
    status: 'ACTIVE',
    hiredAt: '2024-02-05T09:00:00+01:00',
  },
  {
    id: 'coach-demo-003',
    userId: 'mock-coach-003',
    locationId: '10000000-0000-4000-8000-000000000001',
    specialties: ['Boxe fitness', 'Cardio'],
    status: 'ACTIVE',
    hiredAt: '2022-09-19T09:00:00+01:00',
  },
];
