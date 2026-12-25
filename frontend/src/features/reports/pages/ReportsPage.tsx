import { BackendFeatureUnavailable } from '@/features/shared/pages/BackendFeatureUnavailable';

export function ReportsPage() {
  return <BackendFeatureUnavailable title="Rapports" detail="Les rapports agrégés et exports nécessitent des endpoints dédiés qui ne sont pas encore implémentés par le Backend." />;
}
