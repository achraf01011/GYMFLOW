import { useAuth } from '@/contexts/useAuth';
import { AdherentProgressPage } from './AdherentProgressPage';
import { BackendFeatureUnavailable } from '@/features/shared/pages/BackendFeatureUnavailable';

export function ProgressPage() {
  const { state } = useAuth();

  if (state.status === 'loading') {
    return <>Chargement…</>;
  }

  if (state.status !== 'authenticated') {
    return <BackendFeatureUnavailable
      title="Session requise"
      detail="Veuillez vous connecter pour accéder à votre suivi physique."
    />;
  }

  if (state.user.role !== 'ADHERENT') {
    return <BackendFeatureUnavailable
      title="Accès non autorisé"
      detail="Votre rôle ne donne pas accès au suivi physique."
    />;
  }

  return <AdherentProgressPage />;
}
