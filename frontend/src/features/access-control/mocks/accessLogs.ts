import type { AccessLog } from '../types/accessLog';

export const mockAccessLogs: AccessLog[] = [
  { id: 'access-demo-001', userId: 'mock-member-1001', locationId: '10000000-0000-4000-8000-000000000001', eventType: 'ENTRY', result: 'GRANTED', method: 'QR', occurredAt: '2026-12-11T07:42:00+01:00' },
  { id: 'access-demo-002', userId: 'mock-member-1001', locationId: '10000000-0000-4000-8000-000000000001', eventType: 'EXIT', result: 'GRANTED', method: 'QR', occurredAt: '2026-12-11T09:03:00+01:00' },
  { id: 'access-demo-003', userId: 'mock-member-1003', locationId: '10000000-0000-4000-8000-000000000001', eventType: 'ENTRY', result: 'GRANTED', method: 'TURNSTILE', occurredAt: '2026-12-11T08:10:00+01:00' },
  { id: 'access-demo-004', userId: 'mock-member-1005', locationId: '10000000-0000-4000-8000-000000000001', eventType: 'ENTRY', result: 'GRANTED', method: 'FRONT_DESK', occurredAt: '2026-12-11T09:20:00+01:00' },
  { id: 'access-demo-005', userId: 'mock-member-1007', locationId: '10000000-0000-4000-8000-000000000001', eventType: 'ENTRY', result: 'GRANTED', method: 'QR', occurredAt: '2026-12-11T11:04:00+01:00' },
  { id: 'access-demo-006', userId: 'mock-member-1008', locationId: '10000000-0000-4000-8000-000000000001', eventType: 'ENTRY', result: 'DENIED', method: 'TURNSTILE', occurredAt: '2026-12-11T12:12:00+01:00' },
  { id: 'access-demo-007', userId: 'mock-member-1010', locationId: '10000000-0000-4000-8000-000000000001', eventType: 'ENTRY', result: 'GRANTED', method: 'QR', occurredAt: '2026-12-11T13:36:00+01:00' },
  { id: 'access-demo-008', userId: 'mock-coach-001', locationId: '10000000-0000-4000-8000-000000000001', eventType: 'ENTRY', result: 'GRANTED', method: 'FRONT_DESK', occurredAt: '2026-12-11T16:45:00+01:00' },
  { id: 'access-demo-009', userId: 'mock-member-1003', locationId: '10000000-0000-4000-8000-000000000001', eventType: 'EXIT', result: 'GRANTED', method: 'TURNSTILE', occurredAt: '2026-12-10T10:02:00+01:00' },
  { id: 'access-demo-010', userId: 'mock-member-1005', locationId: '10000000-0000-4000-8000-000000000001', eventType: 'ENTRY', result: 'GRANTED', method: 'QR', occurredAt: '2026-12-10T12:26:00+01:00' },
  { id: 'access-demo-011', userId: 'mock-member-1007', locationId: '10000000-0000-4000-8000-000000000001', eventType: 'ENTRY', result: 'GRANTED', method: 'FRONT_DESK', occurredAt: '2026-12-09T18:01:00+01:00' },
  { id: 'access-demo-012', userId: 'mock-member-1008', locationId: '10000000-0000-4000-8000-000000000001', eventType: 'ENTRY', result: 'GRANTED', method: 'QR', occurredAt: '2026-12-08T19:12:00+01:00' },
  { id: 'access-demo-013', userId: 'mock-member-1002', locationId: '10000000-0000-4000-8000-000000000001', eventType: 'ENTRY', result: 'DENIED', method: 'TURNSTILE', occurredAt: '2026-12-08T20:02:00+01:00' },
  { id: 'access-demo-014', userId: 'mock-member-1010', locationId: '10000000-0000-4000-8000-000000000001', eventType: 'ENTRY', result: 'GRANTED', method: 'QR', occurredAt: '2026-12-07T18:34:00+01:00' },
  { id: 'access-demo-015', userId: 'mock-coach-002', locationId: '10000000-0000-4000-8000-000000000001', eventType: 'ENTRY', result: 'GRANTED', method: 'FRONT_DESK', occurredAt: '2026-12-06T07:15:00+01:00' },
];
