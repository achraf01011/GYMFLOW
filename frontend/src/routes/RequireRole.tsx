import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import type { AppRole } from '@/contexts/AuthContextDefinition';
import { useAuth } from '@/contexts/useAuth';
import { RoutePlaceholder } from '@/components/shared/RoutePlaceholder';
import { RouteLoading } from '@/components/shared/RouteLoading';

interface RequireRoleProps {
  allowedRoles: AppRole[];
}

export function RequireRole({ allowedRoles }: RequireRoleProps) {
  const { state } = useAuth();
  const location = useLocation();

  if (state.status === 'loading') return <RouteLoading />;

  if (state.status === 'error') {
    return <main className="mx-auto grid min-h-screen max-w-3xl content-center gap-4 p-6">
      <RoutePlaceholder title="Vérification de session impossible" description={state.message} />
      <Link to="/login" className="font-semibold text-gym-red hover:underline">Aller à la connexion</Link>
    </main>;
  }

  if (state.status === 'unauthenticated') {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (!allowedRoles.includes(state.user.role)) {
    return <Navigate to="/forbidden" replace />;
  }

  return <Outlet />;
}
