import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/useAuth';

export function DashboardStatsRedirect() {
  const { state } = useAuth();
  const destination = state.status === 'authenticated'
    ? state.user.role === 'ADMIN' ? '/admin/dashboard' : state.user.role === 'COACH' ? '/coach/dashboard' : '/adherent/dashboard'
    : '/login';
  return <Navigate to={destination} replace/>;
}
