export type ClassSessionStatus = 'SCHEDULED' | 'CANCELLED' | 'COMPLETED';

export interface ClassSession {
  id: string;
  classId: string;
  courseTitle?: string;
  coachId: string;
  coachName?: string;
  locationId: string;
  room?: string;
  startsAt: string;
  endsAt: string;
  capacity: number;
  bookedSeats?: number;
  availableSeats?: number;
  myReservationStatus?: 'BOOKED' | 'WAITLISTED' | 'CANCELLED' | 'CHECKED_IN' | 'NO_SHOW' | null;
  status: ClassSessionStatus;
}

export type ClassSessionInput = Omit<ClassSession, 'id' | 'courseTitle' | 'coachName' | 'bookedSeats' | 'availableSeats' | 'myReservationStatus' | 'status'> & {
  coachName: string;
  coachEmail: string;
};
