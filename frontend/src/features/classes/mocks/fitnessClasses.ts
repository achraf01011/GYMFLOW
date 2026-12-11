import type { FitnessClass } from '../types/fitnessClass';

export const mockFitnessClasses: FitnessClass[] = [
  { id: 'class-demo-001', name: 'Spinning', category: 'CARDIO', description: 'Cyclisme indoor rythmé et encadré.', durationMinutes: 45, level: 'ALL_LEVELS' },
  { id: 'class-demo-002', name: 'Cross-training', category: 'STRENGTH', description: 'Circuit fonctionnel alternant force et cardio.', durationMinutes: 50, level: 'INTERMEDIATE' },
  { id: 'class-demo-003', name: 'Yoga flow', category: 'MIND_BODY', description: 'Mobilité, respiration et enchaînements fluides.', durationMinutes: 60, level: 'ALL_LEVELS' },
  { id: 'class-demo-004', name: 'Boxe fitness', category: 'COMBAT', description: 'Travail cardio et technique sur sac.', durationMinutes: 50, level: 'BEGINNER' },
  { id: 'class-demo-005', name: 'Circuit HIIT', category: 'CARDIO', description: 'Intervalles courts à intensité progressive.', durationMinutes: 40, level: 'ADVANCED' },
];
