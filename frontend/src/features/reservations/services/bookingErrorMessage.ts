import axios from 'axios';
import { ContractApiError } from '@/features/shared/services/contractApiError';
import { apiErrorMessage } from '@/features/shared/utils/apiErrorMessage';

const messages: Record<string, string> = {
  SUBSCRIPTION_REQUIRED: 'Votre abonnement ne permet pas de réserver cette séance.',
  SESSION_FULL: 'Cette séance est complète.',
  ALREADY_RESERVED: 'Vous êtes déjà inscrit à cette séance.',
  SESSION_CANCELLED: 'Cette séance a été annulée.',
  SESSION_NOT_BOOKABLE: 'Cette séance ne peut plus être réservée.',
  BOOKING_NOT_CANCELLABLE: 'Cette réservation ne peut plus être annulée.',
};

export function bookingErrorMessage(error: unknown, fallback: string) {
  if (error instanceof ContractApiError) return messages[error.body.code] ?? error.message;
  if (axios.isAxiosError(error)) {
    const code = error.response?.data && typeof error.response.data === 'object'
      ? (error.response.data as Record<string, unknown>).code
      : undefined;
    if (typeof code === 'string' && messages[code]) return messages[code];
  }
  return apiErrorMessage(error, fallback);
}
