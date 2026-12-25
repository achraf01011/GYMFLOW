import { axiosInstance } from '@/services/axiosInstance';
import type { ClassSession, ClassSessionInput } from '../types/classSession';
import type { Sprint3Actor } from '@/features/classes/services/classesApi';

export interface SessionsService {
  managementOptions(actor: Sprint3Actor): Promise<SessionManagementOptions>;
  listForWeek(weekOf: string, actor: Sprint3Actor): Promise<ClassSession[]>;
  getById(id: string, actor: Sprint3Actor): Promise<ClassSession>;
  create(input: ClassSessionInput, actor: Sprint3Actor): Promise<ClassSession>;
  update(id: string, input: ClassSessionInput, actor: Sprint3Actor): Promise<ClassSession>;
  cancel(id: string, actor: Sprint3Actor): Promise<ClassSession>;
}

export interface SessionManagementOptions {
  coaches: Array<{ id: string; name: string; email: string }>;
  locationIds: string[];
}

function normalizeSession(session: ClassSession): ClassSession {
  return session.status === 'SCHEDULED' ? session : { ...session, availableSeats: 0 };
}

export const sessionsApi: SessionsService = {
  async managementOptions() {
    return (await axiosInstance.get<SessionManagementOptions>('/v1/sessions/management-options')).data;
  },
  async listForWeek(weekOf) {
    const response = await axiosInstance.get<ClassSession[]>('/v1/sessions', { params: { weekOf } });
    return response.data.map(normalizeSession);
  },
  async getById(id) {
    const response = await axiosInstance.get<ClassSession>(`/v1/sessions/${encodeURIComponent(id)}`);
    return normalizeSession(response.data);
  },
  async create(input) {
    const response = await axiosInstance.post<ClassSession>('/v1/sessions', input);
    return normalizeSession(response.data);
  },
  async update(id, input) {
    const response = await axiosInstance.put<ClassSession>(`/v1/sessions/${encodeURIComponent(id)}`, input);
    return normalizeSession(response.data);
  },
  async cancel(id) {
    const response = await axiosInstance.delete<ClassSession>(`/v1/sessions/${encodeURIComponent(id)}`);
    return normalizeSession(response.data);
  },
};
