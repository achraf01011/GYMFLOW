import { axiosInstance } from '@/services/axiosInstance';
import type { BackendCoach } from '../types/backendCoach';

export interface CreateCoachInput {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface UpdateCoachInput {
  firstName: string;
  lastName: string;
  email: string;
}

export interface CoachesService {
  list(): Promise<BackendCoach[]>;
  create(input: CreateCoachInput): Promise<BackendCoach>;
  update(id: number, input: UpdateCoachInput): Promise<BackendCoach>;
  delete(id: number): Promise<void>;
}

export const coachesApi: CoachesService = {
  async list() {
    return (await axiosInstance.get<BackendCoach[]>('/v1/coaches')).data;
  },
  async create(input) {
    return (await axiosInstance.post<BackendCoach>('/v1/coaches', input)).data;
  },
  async update(id, input) {
    return (await axiosInstance.put<BackendCoach>(`/v1/coaches/${encodeURIComponent(id)}`, input)).data;
  },
  async delete(id) {
    await axiosInstance.delete(`/v1/coaches/${encodeURIComponent(id)}`);
  },
};