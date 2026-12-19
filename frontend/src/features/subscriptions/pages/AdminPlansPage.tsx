import { useQuery } from '@tanstack/react-query';
import { DomainPage } from '@/features/shared/pages/DomainPage';
import { dataMode } from '@/shared/config/dataMode';
import { apiErrorMessage } from '@/features/shared/utils/apiErrorMessage';
import { subscriptionApiService } from '../services/subscriptionApiService';

function ApiPlansPage() {
  const plans = useQuery({ queryKey: ['subscription-plans'], queryFn: subscriptionApiService.listPlans });
  return <div className="space-y-6">
    <header><p className="text-xs font-bold uppercase tracking-[.2em] text-gym-red">GYMFLOW · Catalogue</p><h1 className="mt-2 text-3xl font-bold text-gym-black">Offres d’abonnement</h1><p className="mt-2 text-sm text-slate-500">Formules actives disponibles pour les nouveaux abonnements.</p></header>
    {plans.isPending ? <p className="rounded-xl bg-white p-6 text-sm text-slate-500" role="status">Chargement des formules…</p>
      : plans.isError ? <section className="rounded-xl border border-red-200 bg-white p-5" role="alert"><p className="font-semibold text-red-700">Impossible de charger les formules.</p><p className="mt-1 text-sm text-slate-600">{apiErrorMessage(plans.error, 'Une erreur est survenue.')}</p><button className="mt-3 text-sm font-semibold text-gym-red" onClick={() => void plans.refetch()}>Réessayer</button></section>
        : !plans.data.length ? <p className="rounded-xl bg-white p-8 text-center text-sm text-slate-500">Aucune formule active n’est configurée.</p>
          : <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{plans.data.map((plan) => <article key={plan.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{plan.durationDays} jours</p><h2 className="mt-2 text-xl font-bold text-gym-black">{plan.name}</h2><p className="mt-4 text-3xl font-black text-gym-red">{new Intl.NumberFormat('fr-MA', { style: 'currency', currency: plan.currency }).format(plan.price)}</p>{plan.features.length > 0 && <ul className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-sm text-slate-600">{plan.features.map((feature) => <li key={feature}>✓ {feature}</li>)}</ul>}</article>)}</section>}
  </div>;
}

export function AdminPlansPage() {
  return dataMode === 'mock' ? <DomainPage collection="plans" description="Formules de démonstration en mémoire." /> : <ApiPlansPage />;
}
