import axios from 'axios';

export function apiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const data: unknown = error.response?.data;
    if (data && typeof data === 'object') {
      const body = data as Record<string, unknown>;
      if (typeof body.message === 'string' && body.message.trim()) return body.message;
      const fieldErrors = Object.entries(body).filter((entry): entry is [string, string] => typeof entry[1] === 'string');
      if (fieldErrors.length) return fieldErrors.map(([field, message]) => `${field}: ${message}`).join(' · ');
    }
    if (!error.response) return 'Le serveur GYMFLOW est inaccessible. Vérifiez la connexion puis réessayez.';
    if (error.response.status === 401) return 'Votre session est invalide ou a expiré. Reconnectez-vous.';
    if (error.response.status === 403) return 'Votre rôle ne permet pas cette opération.';
    if (error.response.status === 404) return 'La ressource demandée est introuvable.';
    if (error.response.status === 409) return 'Cette opération entre en conflit avec une donnée existante.';
    if (error.response.status === 400) return 'Certaines informations sont invalides. Vérifiez les champs puis réessayez.';
  }
  return error instanceof Error ? error.message : fallback;
}
