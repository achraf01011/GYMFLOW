import type { ClassSession } from '../types/classSession';

export const mockClassSessions: ClassSession[] = [
  { id: 'session-demo-001', classId: 'class-demo-005', coachId: 'coach-demo-001', locationId: '10000000-0000-4000-8000-000000000001', room: 'Studio Atlas', startsAt: '2026-12-03T18:00:00+01:00', endsAt: '2026-12-03T18:40:00+01:00', capacity: 14, status: 'COMPLETED' },
  { id: 'session-demo-002', classId: 'class-demo-001', coachId: 'coach-demo-003', locationId: '10000000-0000-4000-8000-000000000001', room: 'Studio Atlas', startsAt: '2026-12-07T19:00:00+01:00', endsAt: '2026-12-07T19:45:00+01:00', capacity: 16, status: 'COMPLETED' },
  { id: 'session-demo-003', classId: 'class-demo-003', coachId: 'coach-demo-002', locationId: '10000000-0000-4000-8000-000000000001', room: 'Studio Zen', startsAt: '2026-12-09T07:30:00+01:00', endsAt: '2026-12-09T08:30:00+01:00', capacity: 12, status: 'COMPLETED' },
  { id: 'session-demo-004', classId: 'class-demo-004', coachId: 'coach-demo-003', locationId: '10000000-0000-4000-8000-000000000001', room: 'Studio Atlas', startsAt: '2026-12-12T09:00:00+01:00', endsAt: '2026-12-12T09:50:00+01:00', capacity: 14, status: 'SCHEDULED' },
  { id: 'session-demo-005', classId: 'class-demo-002', coachId: 'coach-demo-001', locationId: '10000000-0000-4000-8000-000000000001', room: 'Studio Atlas', startsAt: '2026-12-12T18:00:00+01:00', endsAt: '2026-12-12T18:50:00+01:00', capacity: 12, status: 'SCHEDULED' },
  { id: 'session-demo-006', classId: 'class-demo-001', coachId: 'coach-demo-003', locationId: '10000000-0000-4000-8000-000000000001', room: 'Studio Atlas', startsAt: '2026-12-13T18:30:00+01:00', endsAt: '2026-12-13T19:15:00+01:00', capacity: 16, status: 'SCHEDULED' },
  { id: 'session-demo-007', classId: 'class-demo-003', coachId: 'coach-demo-002', locationId: '10000000-0000-4000-8000-000000000001', room: 'Studio Zen', startsAt: '2026-12-15T10:00:00+01:00', endsAt: '2026-12-15T11:00:00+01:00', capacity: 1, status: 'SCHEDULED' },
  { id: 'session-demo-008', classId: 'class-demo-005', coachId: 'coach-demo-001', locationId: '10000000-0000-4000-8000-000000000001', room: 'Studio Atlas', startsAt: '2026-12-11T20:00:00+01:00', endsAt: '2026-12-11T20:40:00+01:00', capacity: 14, status: 'CANCELLED' },
];
