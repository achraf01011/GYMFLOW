export type ClassSessionStatus = 'SCHEDULED' | 'CANCELLED' | 'COMPLETED';

export interface ClassSession {
  id: string;
  classId: string;
  coachId: string;
  locationId: string;
  room: string;
  startsAt: string;
  endsAt: string;
  capacity: number;
  status: ClassSessionStatus;
}
