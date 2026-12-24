import { axiosInstance } from '@/services/axiosInstance';
import { dataMode } from '@/shared/config/dataMode';
import { deleteMockRecord, findMockRecord, insertMockRecord, listMockRecords, updateMockRecord } from '@/shared/mocks/mockDomainStore';
import { ContractApiError } from '@/features/shared/services/contractApiError';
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

function requireStaff(actor: Sprint3Actor) {
  if (actor.role !== 'ADMIN' && actor.role !== 'COACH') throw new ContractApiError(403, 'FORBIDDEN', 'Votre rôle ne permet pas de gérer les cours.');
}

const mockClassesService: ClassesService = {
  async list() {
    await Promise.resolve();
    return listMockRecords('classes');
  },
  async create(input, actor) {
    requireStaff(actor);
    if (!input.name.trim() || !Number.isInteger(input.durationMinutes) || input.durationMinutes < 1) {
      throw new ContractApiError(422, 'VALIDATION_ERROR', 'Le nom et une durée valide sont requis.');
    }
    const duplicate = listMockRecords('classes').some((course) => course.name.trim().toLowerCase() === input.name.trim().toLowerCase());
    if (duplicate) throw new ContractApiError(409, 'COURSE_ALREADY_EXISTS', 'Un cours porte déjà ce nom.');
    await Promise.resolve();
    return insertMockRecord('classes', { ...input, name: input.name.trim(), id: crypto.randomUUID() });
  },
  async update(id, input, actor) {
    requireStaff(actor);
    findMockRecord('classes', id);
    const duplicate = listMockRecords('classes').some((course) => course.id !== id && course.name.trim().toLowerCase() === input.name.trim().toLowerCase());
    if (duplicate) throw new ContractApiError(409, 'COURSE_ALREADY_EXISTS', 'Un cours porte déjà ce nom.');
    if (!input.name.trim() || !Number.isInteger(input.durationMinutes) || input.durationMinutes < 1) {
      throw new ContractApiError(422, 'VALIDATION_ERROR', 'Le nom et une durée valide sont requis.');
    }
    await Promise.resolve();
    return updateMockRecord('classes', id, { ...input, name: input.name.trim() });
  },
  async delete(id, actor) {
    requireStaff(actor);
    findMockRecord('classes', id);
    if (listMockRecords('sessions').some((session) => session.classId === id)) {
      throw new ContractApiError(409, 'COURSE_IN_USE', 'Ce cours est utilisé par une séance et ne peut pas être supprimé.');
    }
    await Promise.resolve();
    deleteMockRecord('classes', id);
  },
};

const apiClassesService: ClassesService = {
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

export const classesApi: ClassesService = dataMode === 'mock' ? mockClassesService : apiClassesService;
