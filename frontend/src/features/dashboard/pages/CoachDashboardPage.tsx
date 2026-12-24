import { BackendFeatureUnavailable } from '@/features/shared/pages/BackendFeatureUnavailable';

export function CoachDashboardPage() {
  return <BackendFeatureUnavailable title="Tableau de bord Coach" detail="Les indicateurs Coach et l’association fiable entre le compte connecté et son profil Coach ne sont pas fournis par l’API Backend actuelle." />;
}
