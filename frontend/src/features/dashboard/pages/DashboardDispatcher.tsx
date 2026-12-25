import { RoleDashboardPage } from './RoleDashboardPage';
import { CoachDashboardPage } from './CoachDashboardPage';
import { AdherentDashboardPage } from './AdherentDashboardPage';
import { useAuth } from '@/contexts/useAuth';

export function DashboardDispatcher() {
  const { state } = useAuth();

  switch (state.status) {
    case 'loading':
      return null; // le layout affiche déjà un RouteLoading via Suspense
    case 'unauthenticated':
    case 'error':
      return null;
    default:
      switch (state.user.role) {
        case 'ADMIN':
          return <RoleDashboardPage />;
        case 'COACH':
          return <CoachDashboardPage />;
        case 'ADHERENT':
          return <AdherentDashboardPage />;
        default:
          return null;
      }
  }
}
