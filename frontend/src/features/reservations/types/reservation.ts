export type ReservationStatus = 'BOOKED' | 'WAITLISTED' | 'CANCELLED' | 'CHECKED_IN' | 'NO_SHOW';

export interface Reservation {
  id: string;
  memberId: string;
  sessionId: string;
  courseTitle?: string;
  startsAt?: string;
  endsAt?: string;
  memberDisplayName?: string;
  status: ReservationStatus;
  cancellationReason?: 'MEMBER_CANCELLED' | 'SESSION_CANCELLED' | null;
  createdAt: string;
}

export interface BookingResponse extends Reservation {
  courseTitle: string;
  startsAt: string;
  endsAt: string;
}
