import { axiosInstance } from '@/services/axiosInstance';
import type { ProgressRecord } from '../types/progressRecord';

export const progressApi = {
  async list(): Promise<ProgressRecord[]> {
    return (await axiosInstance.get<ProgressRecord[]>('/v1/progress')).data;
  },

  async create(
    input: {
      weight: number;
      bodyFatPercentage: number;
      waistCircumference: number;
      measurementDate: string;
    }
  ): Promise<ProgressRecord> {
    const payload = {
      weight: input.weight,
      bodyFatPercentage: input.bodyFatPercentage,
      waistCircumference: input.waistCircumference,
      measurementDate: new Date(`${input.measurementDate}T00:00:00`).toISOString(),
    };
    return (await axiosInstance.post<ProgressRecord>('/v1/progress', payload)).data;
  },
};