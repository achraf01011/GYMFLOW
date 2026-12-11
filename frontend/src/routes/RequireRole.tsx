import { Navigate, Outlet, useLocation } from 'react-router-dom';
import type { AppRole } from '@/contexts/AuthContextDefinition';
import { useAuth } from '@/contexts/useAuth';
import { RoutePlaceholder } from '@/components/shared/RoutePlaceholder';

interface RequireRoleProps {
  allowedRoles: AppRole[];
}

export function RequireRole({ allowedRoles }: RequireRoleProps) {
  const { state } = useAuth();
  const location = useLocation();

  if (state.status === 'unconfigured') {
    return (
      <RoutePlaceholder
        title="Authentification à configurer"
        description="La protection des espaces est prête. Le flux d'authentification et le format des rôles restent à valider avec le backend."
      />
    );
  }

  if (state.status === 'unauthenticated') {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (!allowedRoles.includes(state.user.role)) {
    return <Navigate to="/forbidden" replace />;
  }

  return <Outlet />;
}
