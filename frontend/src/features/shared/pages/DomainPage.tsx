import type { DomainCollection } from '../services/domainService';
import { BackendFeatureUnavailable } from './BackendFeatureUnavailable';

const titles: Record<DomainCollection, string> = {
  users: 'Comptes', members: 'Membres', coaches: 'Coachs', plans: 'Offres d’abonnement', subscriptions: 'Abonnements', payments: 'Paiements', classes: 'Cours collectifs', sessions: 'Planning des séances', reservations: 'Réservations', progressRecords: 'Suivi des progrès', accessLogs: 'Contrôle d’accès',
};

export function DomainPage({ collection, description }: { collection: DomainCollection; description?: string }) {
  return <BackendFeatureUnavailable title={titles[collection]} detail={description ?? `Le Backend ne fournit pas encore de ressource compatible pour « ${titles[collection]} ».`} />;
}
