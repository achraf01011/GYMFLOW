import axios from 'axios';

export function apiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 401) return 'Votre session a expiré. Veuillez vous reconnecter.';
    if (error.response?.status === 403) return 'Vous n’avez pas l’autorisation nécessaire pour effectuer cette action.';
    if (!error.response) return 'Impossible de charger les données. Veuillez réessayer.';
    const data: unknown = error.response?.data;
    if (data && typeof data === 'object') {
      const body = data as Record<string, unknown>;
      if (typeof body.message === 'string' && body.message.trim()) return body.message;
      const fieldErrors = Object.entries(body).filter((entry): entry is [string, string] => typeof entry[1] === 'string');
      if (fieldErrors.length) return fieldErrors.map(([field, message]) => `${field}: ${message}`).join(' · ');
    }
    if (error.response.status === 404) return fallback;
    if (error.response.status === 409) return 'Cette opération ne peut pas être effectuée avec les données actuelles.';
    if (error.response.status === 400) return 'Certaines informations sont invalides. Vérifiez les champs puis réessayez.';
    if (error.response.status >= 500) return 'Impossible de charger les données. Veuillez réessayer.';
  }
  return error instanceof Error ? error.message : fallback;
}
