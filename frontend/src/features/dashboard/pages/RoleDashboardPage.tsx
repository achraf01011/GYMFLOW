import { useAuth } from '@/contexts/useAuth';
import { BackendFeatureUnavailable } from '@/features/shared/pages/BackendFeatureUnavailable';

export function RoleDashboardPage() {
  const { state } = useAuth();
  const role = state.status === 'authenticated' ? state.user.role : 'utilisateur';
  return <BackendFeatureUnavailable title="Tableau de bord" detail={`Les indicateurs agrégés du tableau de bord ${role} nécessitent GET /api/v1/dashboard/stats, qui n’est pas encore implémenté par le Backend.`} />;
}
