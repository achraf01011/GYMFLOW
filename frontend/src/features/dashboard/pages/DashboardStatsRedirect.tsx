import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/useAuth';
import { RouteLoading } from '@/components/shared/RouteLoading';

export function DashboardStatsRedirect() {
  const { state } = useAuth();
  if (state.status === 'loading') return <RouteLoading />;
  const destination = state.status === 'authenticated'
    ? state.user.role === 'ADMIN' ? '/admin/dashboard' : state.user.role === 'COACH' ? '/coach/dashboard' : '/adherent/dashboard'
    : '/login';
  return <Navigate to={destination} replace/>;
}
