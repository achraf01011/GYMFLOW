import { axiosInstance } from '@/services/axiosInstance';
import { dataMode } from '@/shared/config/dataMode';
import { findMockRecord, insertMockRecord, listMockRecords, updateMockRecord } from '@/shared/mocks/mockDomainStore';
import { ContractApiError } from '@/features/shared/services/contractApiError';
import type { ClassSession, ClassSessionInput } from '../types/classSession';
import type { Sprint3Actor } from '@/features/classes/services/classesApi';

export interface SessionsService {
  listForWeek(weekOf: string, actor: Sprint3Actor): Promise<ClassSession[]>;
  getById(id: string, actor: Sprint3Actor): Promise<ClassSession>;
  create(input: ClassSessionInput, actor: Sprint3Actor): Promise<ClassSession>;
  update(id: string, input: ClassSessionInput, actor: Sprint3Actor): Promise<ClassSession>;
  cancel(id: string, actor: Sprint3Actor): Promise<ClassSession>;
}

const activeSeatStatuses = new Set(['BOOKED', 'CHECKED_IN']);
const overlap = (aStart: string, aEnd: string, bStart: string, bEnd: string) => new Date(aStart) < new Date(bEnd) && new Date(bStart) < new Date(aEnd);

function findCoachId(actor: Sprint3Actor) {
  if (actor.role !== 'COACH') return undefined;
  const coach = listMockRecords('coaches').find((item) => item.id === actor.linkedEntityId || item.userId === actor.userId);
  if (!coach) throw new ContractApiError(403, 'SESSION_OUT_OF_SCOPE', 'Le profil coach ne correspond à aucun coach autorisé.');
  return coach.id;
}

function requireSessionScope(session: ClassSession, actor: Sprint3Actor) {
  if (actor.role === 'ADMIN') return;
  const ownCoachId = findCoachId(actor);
  if (!ownCoachId || session.coachId !== ownCoachId) throw new ContractApiError(403, 'SESSION_OUT_OF_SCOPE', 'Vous pouvez gérer uniquement vos propres séances.');
}

function sessionResponse(session: ClassSession, actor: Sprint3Actor): ClassSession {
  const course = findMockRecord('classes', session.classId);
  const coach = listMockRecords('coaches').find((item) => item.id === session.coachId);
  const coachUser = coach ? listMockRecords('users').find((user) => user.id === coach.userId) : undefined;
  const reservations = listMockRecords('reservations').filter((item) => item.sessionId === session.id);
  const bookedSeats = reservations.filter((item) => activeSeatStatuses.has(item.status)).length;
  const ownReservation = actor.role === 'ADHERENT'
    ? reservations.filter((item) => item.memberId === actor.linkedEntityId).sort((a, b) => Number(['BOOKED', 'CHECKED_IN', 'WAITLISTED'].includes(b.status)) - Number(['BOOKED', 'CHECKED_IN', 'WAITLISTED'].includes(a.status)) || b.createdAt.localeCompare(a.createdAt))[0]
    : undefined;
  return {
    ...session,
    courseTitle: course.name,
    coachName: coachUser?.name ?? 'Coach',
    bookedSeats,
    availableSeats: session.status === 'SCHEDULED' ? Math.max(0, session.capacity - bookedSeats) : 0,
    myReservationStatus: ownReservation?.status ?? null,
  };
}

function assertMonday(weekOf: string) {
  const date = new Date(`${weekOf}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== weekOf || date.getUTCDay() !== 1) {
    throw new ContractApiError(400, 'VALIDATION_ERROR', 'weekOf doit être une date ISO correspondant à un lundi.');
  }
}

function activeSeatCount(sessionId: string) {
  return listMockRecords('reservations').filter((item) => item.sessionId === sessionId && activeSeatStatuses.has(item.status)).length;
}

function validateSession(input: ClassSessionInput, exceptId?: string) {
  if (!findOptional('classes', input.classId)) throw new ContractApiError(404, 'RELATED_RESOURCE_NOT_FOUND', 'Le cours sélectionné est introuvable.');
  if (!findOptional('coaches', input.coachId)) throw new ContractApiError(404, 'RELATED_RESOURCE_NOT_FOUND', 'Le coach sélectionné est introuvable.');
  if (!listMockRecords('coaches').some((coach) => coach.locationId === input.locationId)) throw new ContractApiError(404, 'RELATED_RESOURCE_NOT_FOUND', 'Le club sélectionné est introuvable.');
  if (!input.locationId || !input.startsAt || !input.endsAt || !Number.isFinite(new Date(input.startsAt).getTime()) || !Number.isFinite(new Date(input.endsAt).getTime()) || new Date(input.endsAt) <= new Date(input.startsAt) || !Number.isInteger(input.capacity) || input.capacity < 1) {
    throw new ContractApiError(422, 'VALIDATION_ERROR', 'Vérifiez le cours, le coach, les dates et la capacité.');
  }
  const conflicting = listMockRecords('sessions').find((session) => session.id !== exceptId && session.status === 'SCHEDULED' && (session.coachId === input.coachId || (session.locationId === input.locationId && session.room === input.room)) && overlap(input.startsAt, input.endsAt, session.startsAt, session.endsAt));
  if (conflicting) throw new ContractApiError(409, 'SESSION_SCHEDULE_CONFLICT', 'Le coach ou la salle est déjà réservé sur ce créneau.');
}

function findOptional<K extends 'classes' | 'coaches'>(collection: K, id: string) {
  return listMockRecords(collection).find((record) => record.id === id);
}

const mockSessionsService: SessionsService = {
  async listForWeek(weekOf, actor) {
    assertMonday(weekOf);
    await Promise.resolve();
    const weekStart = new Date(`${weekOf}T00:00:00Z`).getTime();
    const weekEnd = weekStart + 7 * 24 * 60 * 60 * 1000;
    return listMockRecords('sessions')
      .filter((session) => new Date(session.startsAt).getTime() >= weekStart && new Date(session.startsAt).getTime() < weekEnd)
      .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
      .map((session) => sessionResponse(session, actor));
  },
  async getById(id, actor) {
    await Promise.resolve();
    return sessionResponse(findMockRecord('sessions', id), actor);
  },
  async create(input, actor) {
    if (actor.role !== 'ADMIN' && actor.role !== 'COACH') throw new ContractApiError(403, 'FORBIDDEN', 'Votre rôle ne permet pas de créer une séance.');
    if (actor.role === 'COACH' && input.coachId !== findCoachId(actor)) throw new ContractApiError(403, 'SESSION_OUT_OF_SCOPE', 'Un coach ne peut créer que ses propres séances.');
    validateSession(input);
    await Promise.resolve();
    const session = insertMockRecord('sessions', { ...input, id: crypto.randomUUID(), status: 'SCHEDULED' });
    return sessionResponse(session, actor);
  },
  async update(id, input, actor) {
    if (actor.role !== 'ADMIN' && actor.role !== 'COACH') throw new ContractApiError(403, 'FORBIDDEN', 'Votre rôle ne permet pas de modifier une séance.');
    const current = findMockRecord('sessions', id);
    requireSessionScope(current, actor);
    if (current.status === 'CANCELLED') throw new ContractApiError(409, 'SESSION_CANCELLED', 'Une séance annulée ne peut pas être modifiée.');
    if (actor.role === 'COACH' && input.coachId !== findCoachId(actor)) throw new ContractApiError(403, 'SESSION_OUT_OF_SCOPE', 'Un coach ne peut pas réattribuer une séance à un autre coach.');
    validateSession(input, id);
    const booked = activeSeatCount(id);
    if (input.capacity < booked) throw new ContractApiError(409, 'CAPACITY_BELOW_BOOKED', `La capacité ne peut pas être inférieure aux réservations actives (${booked}).`, [{ field: 'capacity', message: `Valeur minimale : ${booked}.` }]);
    await Promise.resolve();
    return sessionResponse(updateMockRecord('sessions', id, { ...input }), actor);
  },
  async cancel(id, actor) {
    if (actor.role !== 'ADMIN' && actor.role !== 'COACH') throw new ContractApiError(403, 'FORBIDDEN', 'Votre rôle ne permet pas d’annuler une séance.');
    const current = findMockRecord('sessions', id);
    requireSessionScope(current, actor);
    await Promise.resolve();
    if (current.status !== 'CANCELLED') {
      updateMockRecord('sessions', id, { status: 'CANCELLED' });
      listMockRecords('reservations').filter((booking) => booking.sessionId === id && ['BOOKED', 'WAITLISTED'].includes(booking.status)).forEach((booking) => {
        updateMockRecord('reservations', booking.id, { status: 'CANCELLED', cancellationReason: 'SESSION_CANCELLED' });
      });
    }
    return sessionResponse(findMockRecord('sessions', id), actor);
  },
};

const apiSessionsService: SessionsService = {
  async listForWeek(weekOf) {
    return (await axiosInstance.get<ClassSession[]>('/v1/sessions', { params: { weekOf } })).data;
  },
  async getById(id) {
    return (await axiosInstance.get<ClassSession>(`/v1/sessions/${encodeURIComponent(id)}`)).data;
  },
  async create(input) {
    return (await axiosInstance.post<ClassSession>('/v1/sessions', input)).data;
  },
  async update(id, input) {
    return (await axiosInstance.put<ClassSession>(`/v1/sessions/${encodeURIComponent(id)}`, input)).data;
  },
  async cancel(id) {
    return (await axiosInstance.delete<ClassSession>(`/v1/sessions/${encodeURIComponent(id)}`)).data;
  },
};

export const sessionsApi: SessionsService = dataMode === 'mock' ? mockSessionsService : apiSessionsService;
