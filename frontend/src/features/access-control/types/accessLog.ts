export type AccessEventType = 'ENTRY' | 'EXIT';
export type AccessResult = 'GRANTED' | 'DENIED';
export type AccessMethod = 'QR' | 'FRONT_DESK' | 'TURNSTILE';

export interface AccessLog {
  id: string;
  userId: string;
  locationId: string;
  eventType: AccessEventType;
  result: AccessResult;
  method: AccessMethod;
  occurredAt: string;
}
