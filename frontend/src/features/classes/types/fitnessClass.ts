export type FitnessClassCategory = 'CARDIO' | 'STRENGTH' | 'MIND_BODY' | 'COMBAT' | 'AQUATIC';
export type FitnessClassLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'ALL_LEVELS';

/** UI catalog type; final taxonomy and attributes require Backend confirmation. */
export interface FitnessClass {
  id: string;
  name: string;
  category?: FitnessClassCategory;
  description?: string;
  durationMinutes: number;
  level?: FitnessClassLevel;
}

export type FitnessClassInput = Omit<FitnessClass, 'id'>;
