import { axiosInstance } from '@/services/axiosInstance';
import type { AppRole } from '@/contexts/AuthContextDefinition';
import type { FitnessClass, FitnessClassInput } from '../types/fitnessClass';

export interface Sprint3Actor {
  role: AppRole;
  userId: string;
  linkedEntityId?: string;
}

export interface ClassesService {
  list(actor: Sprint3Actor): Promise<FitnessClass[]>;
  create(input: FitnessClassInput, actor: Sprint3Actor): Promise<FitnessClass>;
  update(id: string, input: FitnessClassInput, actor: Sprint3Actor): Promise<FitnessClass>;
  delete(id: string, actor: Sprint3Actor): Promise<void>;
}

export const classesApi: ClassesService = {
  async list() {
    return (await axiosInstance.get<FitnessClass[]>('/v1/classes')).data;
  },
  async create(input) {
    return (await axiosInstance.post<FitnessClass>('/v1/classes', input)).data;
  },
  async update(id, input) {
    return (await axiosInstance.put<FitnessClass>(`/v1/classes/${encodeURIComponent(id)}`, input)).data;
  },
  async delete(id) {
    await axiosInstance.delete(`/v1/classes/${encodeURIComponent(id)}`);
  },
};
