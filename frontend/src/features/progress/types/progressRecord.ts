export interface ProgressRecord {
  id: string;
  memberId: string;
  measurementDate: string;
  weight: number;
  height?: number;
  bodyFatPercentage: number;
  waistCircumference?: number;
  notes?: string;
  createdAt?: string;
}