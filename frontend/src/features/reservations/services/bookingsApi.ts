import { axiosInstance } from '@/services/axiosInstance';
import { dataMode } from '@/shared/config/dataMode';
import { findMockRecord, insertMockRecord, listMockRecords, updateMockRecord } from '@/shared/mocks/mockDomainStore';
import { ContractApiError } from '@/features/shared/services/contractApiError';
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

function assertWeek(weekOf?: string) {
  if (!weekOf) return;
  const date = new Date(`${weekOf}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== weekOf || date.getUTCDay() !== 1) {
    throw new ContractApiError(400, 'VALIDATION_ERROR', 'weekOf doit être une date ISO correspondant à un lundi.');
  }
}

function mapBooking(booking: ReturnType<typeof listMockRecords<'reservations'>>[number]): BookingResponse {
  const session = findMockRecord('sessions', booking.sessionId);
  const course = findMockRecord('classes', session.classId);
  const member = findMockRecord('members', booking.memberId);
  return {
    ...booking,
    courseTitle: course.name,
    startsAt: session.startsAt,
    endsAt: session.endsAt,
    memberDisplayName: `${member.firstName} ${member.lastName.slice(0, 1)}.`,
  };
}

function actorCoachId(actor: Sprint3Actor) {
  return listMockRecords('coaches').find((coach) => coach.id === actor.linkedEntityId || coach.userId === actor.userId)?.id;
}

const mockBookingsService: BookingsService = {
  async list(filters, actor) {
    assertWeek(filters.weekOf);
    await Promise.resolve();
    let sessions = listMockRecords('sessions');
    if (actor.role === 'COACH') {
      const coachId = actorCoachId(actor);
      if (!coachId) throw new ContractApiError(403, 'SESSION_OUT_OF_SCOPE', 'Le profil coach ne correspond à aucun coach autorisé.');
      sessions = sessions.filter((session) => session.coachId === coachId);
    }
    let sessionIds = new Set(sessions.map((session) => session.id));
    if (filters.sessionId) sessionIds = new Set([...sessionIds].filter((id) => id === filters.sessionId));
    if (filters.classId) sessionIds = new Set(sessions.filter((session) => sessionIds.has(session.id) && session.classId === filters.classId).map((session) => session.id));
    if (filters.weekOf) {
      const weekStart = new Date(`${filters.weekOf}T00:00:00Z`).getTime();
      const weekEnd = weekStart + 7 * 24 * 60 * 60 * 1000;
      sessionIds = new Set(sessions.filter((session) => sessionIds.has(session.id) && new Date(session.startsAt).getTime() >= weekStart && new Date(session.startsAt).getTime() < weekEnd).map((session) => session.id));
    }
    let bookings = listMockRecords('reservations').filter((booking) => sessionIds.has(booking.sessionId));
    if (actor.role === 'ADHERENT') {
      const memberId = actor.linkedEntityId ?? actor.userId;
      bookings = bookings.filter((booking) => booking.memberId === memberId);
    }
    return bookings.sort((a, b) => (findMockRecord('sessions', a.sessionId).startsAt + a.createdAt).localeCompare(findMockRecord('sessions', b.sessionId).startsAt + b.createdAt)).map(mapBooking);
  },
  async listForSession(sessionId, actor) {
    await Promise.resolve();
    if (actor.role !== 'ADMIN' && actor.role !== 'COACH') throw new ContractApiError(403, 'FORBIDDEN', 'Cette liste est réservée à l’administration et aux coachs.');
    const session = findMockRecord('sessions', sessionId);
    if (actor.role === 'COACH' && session.coachId !== actorCoachId(actor)) {
      throw new ContractApiError(403, 'SESSION_OUT_OF_SCOPE', 'Vous pouvez consulter uniquement les réservations de vos séances.');
    }
    return listMockRecords('reservations').filter((booking) => booking.sessionId === sessionId).map(mapBooking);
  },
  async create(sessionId, actor) {
    await Promise.resolve();
    if (actor.role !== 'ADHERENT') throw new ContractApiError(403, 'FORBIDDEN', 'Seul un adhérent peut réserver une séance.');
    const session = findMockRecord('sessions', sessionId);
    if (session.status === 'CANCELLED') throw new ContractApiError(409, 'SESSION_CANCELLED', 'Cette séance a été annulée.');
    if (session.status === 'COMPLETED') throw new ContractApiError(409, 'SESSION_NOT_BOOKABLE', 'Cette séance ne peut plus être réservée.');
    const memberId = actor.linkedEntityId;
    if (!memberId || !listMockRecords('members').some((member) => member.id === memberId)) {
      throw new ContractApiError(403, 'FORBIDDEN', 'Votre compte n’est pas associé à un profil adhérent.');
    }
    const today = new Date();
    const todayIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    const hasActiveSubscription = listMockRecords('subscriptions').some((subscription) => subscription.memberId === memberId && subscription.status === 'ACTIVE' && subscription.startDate <= todayIso && subscription.endDate >= todayIso);
    if (!hasActiveSubscription) throw new ContractApiError(403, 'SUBSCRIPTION_REQUIRED', 'Votre abonnement ne permet pas de réserver cette séance.');
    const currentBookings = listMockRecords('reservations').filter((booking) => booking.sessionId === sessionId);
    if (currentBookings.some((booking) => booking.memberId === memberId && ['BOOKED', 'CHECKED_IN', 'WAITLISTED'].includes(booking.status))) {
      throw new ContractApiError(409, 'ALREADY_RESERVED', 'Vous êtes déjà inscrit à cette séance.');
    }
    const bookedSeats = currentBookings.filter((booking) => ['BOOKED', 'CHECKED_IN'].includes(booking.status)).length;
    if (bookedSeats >= session.capacity) throw new ContractApiError(409, 'SESSION_FULL', 'Cette séance est complète.');
    const booking = {
      id: crypto.randomUUID(),
      memberId,
      sessionId,
      status: 'BOOKED' as const,
      createdAt: new Date().toISOString(),
      cancellationReason: null,
    };
    const stored = insertMockRecord('reservations', booking);
    return mapBooking(stored);
  },
  async cancel(bookingId, actor) {
    await Promise.resolve();
    const booking = findMockRecord('reservations', bookingId);
    if (actor.role === 'ADHERENT' && booking.memberId !== actor.linkedEntityId) {
      throw new ContractApiError(403, 'FORBIDDEN', 'Vous pouvez annuler uniquement vos propres réservations.');
    }
    if (actor.role === 'COACH') {
      const session = findMockRecord('sessions', booking.sessionId);
      if (session.coachId !== actorCoachId(actor)) throw new ContractApiError(403, 'SESSION_OUT_OF_SCOPE', 'Vous pouvez gérer uniquement les réservations de vos séances.');
    }
    if (actor.role !== 'ADMIN' && actor.role !== 'COACH' && actor.role !== 'ADHERENT') {
      throw new ContractApiError(403, 'FORBIDDEN', 'Votre rôle ne permet pas d’annuler une réservation.');
    }
    if (!['BOOKED', 'WAITLISTED'].includes(booking.status)) {
      throw new ContractApiError(409, 'BOOKING_NOT_CANCELLABLE', 'Cette réservation ne peut plus être annulée.');
    }
    updateMockRecord('reservations', bookingId, { status: 'CANCELLED', cancellationReason: 'MEMBER_CANCELLED' });
  },
};

const apiBookingsService: BookingsService = {
  async list(filters) {
    return (await axiosInstance.get<BookingResponse[]>('/v1/bookings', { params: filters })).data;
  },
  async listForSession(sessionId) {
    return (await axiosInstance.get<BookingResponse[]>(`/v1/sessions/${encodeURIComponent(sessionId)}/bookings`)).data;
  },
  async create(sessionId) {
    return (await axiosInstance.post<BookingResponse>(`/v1/sessions/${encodeURIComponent(sessionId)}/bookings`)).data;
  },
  async cancel(bookingId) {
    await axiosInstance.delete(`/v1/bookings/${encodeURIComponent(bookingId)}`);
  },
};

export const bookingsApi: BookingsService = dataMode === 'mock' ? mockBookingsService : apiBookingsService;
