export type CoachStatus = 'ACTIVE' | 'INACTIVE';

/** Frontend-only projection; user and coach relations need Backend confirmation. */
export interface Coach {
  id: string;
  userId: string;
  locationId: string;
  specialties: string[];
  status: CoachStatus;
  hiredAt: string;
}
