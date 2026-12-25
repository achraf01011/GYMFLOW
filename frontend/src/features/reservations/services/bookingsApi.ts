import { axiosInstance } from '@/services/axiosInstance';
import type { Sprint3Actor } from '@/features/classes/services/classesApi';
import type { BookingResponse } from '../types/reservation';

export interface BookingFilters {
  sessionId?: string;
  classId?: string;
  weekOf?: string;
}

export interface BookingsService {
  list(filters: BookingFilters, actor: Sprint3Actor): Promise<BookingResponse[]>;
  listForSession(sessionId: string, actor: Sprint3Actor): Promise<BookingResponse[]>;
  create(sessionId: string, actor: Sprint3Actor): Promise<BookingResponse>;
  cancel(bookingId: string, actor: Sprint3Actor): Promise<void>;
}

export const bookingsApi: BookingsService = {
  async list(filters) {
    return (await axiosInstance.get<BookingResponse[]>('/v1/bookings', { params: filters })).data;
  },
  async listForSession(sessionId) {
    // The current Backend exposes this filter on GET /bookings; the per-session
    // GET /sessions/{sessionId}/bookings route is not implemented there.
    return (await axiosInstance.get<BookingResponse[]>('/v1/bookings', { params: { sessionId } })).data;
  },
  async create(sessionId) {
    return (await axiosInstance.post<BookingResponse>(`/v1/sessions/${encodeURIComponent(sessionId)}/bookings`)).data;
  },
  async cancel(bookingId) {
    await axiosInstance.delete(`/v1/bookings/${encodeURIComponent(bookingId)}`);
  },
};
