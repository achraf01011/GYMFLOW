export type ReservationStatus = 'BOOKED' | 'WAITLISTED' | 'CANCELLED' | 'CHECKED_IN' | 'NO_SHOW';

export interface Reservation {
  id: string;
  memberId: string;
  sessionId: string;
  status: ReservationStatus;
  createdAt: string;
}
