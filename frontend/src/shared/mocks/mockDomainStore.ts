import type { AccessLog } from '@/features/access-control/types/accessLog';
import { mockAccessLogs } from '@/features/access-control/mocks/accessLogs';
import type { MockUser } from '@/features/auth/mocks/users';
import { mockUsers } from '@/features/auth/mocks/users';
import type { Member } from '@/features/members/types/member';
import { seedMembers } from '@/features/members/mocks/members';
import type { FitnessClass } from '@/features/classes/types/fitnessClass';
import { mockFitnessClasses } from '@/features/classes/mocks/fitnessClasses';
import type { Coach } from '@/features/coaches/types/coach';
import { mockCoaches } from '@/features/coaches/mocks/coaches';
import type { Payment } from '@/features/payments/types/payment';
import { mockPayments } from '@/features/payments/mocks/payments';
import type { ProgressRecord } from '@/features/progress/types/progressRecord';
import { mockProgressRecords } from '@/features/progress/mocks/progressRecords';
import type { Reservation } from '@/features/reservations/types/reservation';
import { mockReservations } from '@/features/reservations/mocks/reservations';
import type { ClassSession } from '@/features/schedule/types/classSession';
import { mockClassSessions } from '@/features/schedule/mocks/classSessions';
import type { SubscriptionPlan } from '@/features/subscriptions/types/subscriptionPlan';
import { mockSubscriptionPlans } from '@/features/subscriptions/mocks/plans';
import type { Subscription } from '@/features/subscriptions/types/subscription';
import { mockSubscriptions } from '@/features/subscriptions/mocks/subscriptions';
import { dataMode } from '@/shared/config/dataMode';

export interface MockDomainCollections {
  users: MockUser;
  members: Member;
  coaches: Coach;
  plans: SubscriptionPlan;
  subscriptions: Subscription;
  payments: Payment;
  classes: FitnessClass;
  sessions: ClassSession;
  reservations: Reservation;
  progressRecords: ProgressRecord;
  accessLogs: AccessLog;
}

type CollectionName = keyof MockDomainCollections;
type Store = { [K in CollectionName]: MockDomainCollections[K][] };

const store: Store = {
  users: mockUsers.map((record) => ({ ...record })),
  members: seedMembers.map((record) => ({ ...record })),
  coaches: mockCoaches.map((record) => ({ ...record, specialties: [...record.specialties] })),
  plans: mockSubscriptionPlans.map((record) => ({ ...record, features: [...record.features] })),
  subscriptions: mockSubscriptions.map((record) => ({ ...record })),
  payments: mockPayments.map((record) => ({ ...record })),
  classes: mockFitnessClasses.map((record) => ({ ...record })),
  sessions: mockClassSessions.map((record) => ({ ...record })),
  reservations: mockReservations.map((record) => ({ ...record })),
  progressRecords: mockProgressRecords.map((record) => ({ ...record })),
  accessLogs: mockAccessLogs.map((record) => ({ ...record })),
};

const idCounters = new Map<string, number>();

export function requireMockMode() {
  if (dataMode !== 'mock') {
    throw new Error('Cette opération de domaine est disponible en mode Mock; aucune route API n’a été confirmée.');
  }
}

export function createMockId(prefix: string): string {
  const next = (idCounters.get(prefix) ?? 0) + 1;
  idCounters.set(prefix, next);
  return `mock-${prefix}-${String(next).padStart(4, '0')}`;
}

export function listMockRecords<K extends CollectionName>(collection: K): MockDomainCollections[K][] {
  requireMockMode();
  return store[collection].map((record) => ({ ...record })) as MockDomainCollections[K][];
}

export function findMockRecord<K extends CollectionName>(collection: K, id: string): MockDomainCollections[K] {
  requireMockMode();
  const record = store[collection].find((candidate) => candidate.id === id);
  if (!record) throw new Error(`Enregistrement introuvable: ${id}`);
  return { ...record } as MockDomainCollections[K];
}

export function insertMockRecord<K extends CollectionName>(collection: K, record: MockDomainCollections[K]): MockDomainCollections[K] {
  requireMockMode();
  const records = store[collection] as MockDomainCollections[K][];
  if (records.some((candidate) => candidate.id === record.id)) throw new Error(`Identifiant déjà utilisé: ${record.id}`);
  store[collection] = [...records, { ...record }] as Store[K];
  return { ...record };
}

export function updateMockRecord<K extends CollectionName>(
  collection: K,
  id: string,
  patch: Partial<MockDomainCollections[K]>,
): MockDomainCollections[K] {
  requireMockMode();
  const records = store[collection] as MockDomainCollections[K][];
  const current = records.find((candidate) => candidate.id === id);
  if (!current) throw new Error(`Enregistrement introuvable: ${id}`);
  const updated = { ...current, ...patch } as MockDomainCollections[K];
  store[collection] = records.map((record) => (record.id === id ? updated : record)) as Store[K];
  return { ...updated };
}

export function deleteMockRecord<K extends CollectionName>(collection: K, id: string): MockDomainCollections[K] {
  requireMockMode();
  const records = store[collection] as MockDomainCollections[K][];
  const record = records.find((candidate) => candidate.id === id);
  if (!record) throw new Error(`Enregistrement introuvable: ${id}`);
  store[collection] = records.filter((candidate) => candidate.id !== id) as Store[K];
  return { ...record };
}
