import { BackendFeatureUnavailable } from '@/features/shared/pages/BackendFeatureUnavailable';

export function ProgressPage() {
  return <BackendFeatureUnavailable title="Suivi des progrès" detail="Aucun endpoint Backend de mesures et d’historique de progression n’est présent dans le contrat ou les controllers actuels." />;
}
