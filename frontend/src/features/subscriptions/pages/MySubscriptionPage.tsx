import { DomainPage } from '@/features/shared/pages/DomainPage';
import { dataMode } from '@/shared/config/dataMode';
import { useQuery } from '@tanstack/react-query';
import { axiosInstance } from '@/services/axiosInstance';
import { apiErrorMessage } from '@/features/shared/utils/apiErrorMessage';
import type { Subscription } from '../types/subscription';
import type { SubscriptionPlan } from '../types/subscriptionPlan';

interface MySubscriptionResponse {
  memberId: string;
  subscription: Subscription | null;
  plan: SubscriptionPlan | null;
}

const subscriptionStatusLabel: Record<Subscription['status'], string> = {
  ACTIVE: 'Actif', EXPIRED: 'Expiré', CANCELLED: 'Annulé', PENDING: 'En attente',
};
const subscriptionStatusClass: Record<Subscription['status'], string> = {
  ACTIVE: 'bg-emerald-50 text-emerald-700', EXPIRED: 'bg-zinc-100 text-zinc-600', CANCELLED: 'bg-red-50 text-red-700', PENDING: 'bg-amber-50 text-amber-700',
};
const displayDate = (value: string) => new Intl.DateTimeFormat('fr-MA', { dateStyle: 'long' }).format(new Date(`${value}T00:00:00`));

function ApiMySubscriptionPage() {
  const query = useQuery({
    queryKey: ['my-subscription'],
    queryFn: async () => (await axiosInstance.get<MySubscriptionResponse>('/v1/me/subscription')).data,
  });

  return <div className="mx-auto max-w-4xl space-y-5">
    <header><p className="text-xs font-bold uppercase tracking-[.2em] text-gym-red">GYMFLOW · Espace adhérent</p><h1 className="mt-2 text-3xl font-bold text-gym-black">Mon abonnement</h1><p className="mt-2 text-sm text-slate-500">Votre formule et son échéance.</p></header>
    {query.isPending ? <p className="rounded-xl bg-white p-6 text-sm text-slate-500" role="status">Chargement de votre abonnement…</p>
      : query.isError ? <section className="rounded-xl border border-red-200 bg-white p-6" role="alert"><h2 className="font-semibold text-red-700">Impossible de charger votre abonnement.</h2><p className="mt-2 text-sm text-slate-600">{apiErrorMessage(query.error, 'Une erreur est survenue.')}</p><button className="mt-4 text-sm font-semibold text-gym-red" onClick={() => void query.refetch()}>Réessayer</button></section>
        : !query.data.subscription ? <section className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm"><h2 className="text-xl font-bold text-gym-black">Aucun abonnement en cours</h2><p className="mt-2 text-sm text-slate-500">Aucun abonnement actif ou à venir n’est associé à votre compte.</p></section>
          : <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-sm text-slate-500">Votre formule</p><h2 className="mt-1 text-2xl font-bold text-gym-black">{query.data.plan?.name ?? 'Formule'}</h2></div><span className={`rounded-full px-3 py-1.5 text-sm font-semibold ${subscriptionStatusClass[query.data.subscription.status]}`}>{subscriptionStatusLabel[query.data.subscription.status]}</span></div>
            <p className="mt-5 text-3xl font-black text-gym-red">{query.data.plan ? new Intl.NumberFormat('fr-MA', { style: 'currency', currency: query.data.plan.currency }).format(query.data.plan.price) : 'Prix non disponible'}</p>
            <dl className="mt-6 grid gap-5 border-t border-slate-100 pt-6 sm:grid-cols-3"><div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Durée</dt><dd className="mt-1 text-sm font-medium">{query.data.plan ? `${query.data.plan.durationDays} jours` : '—'}</dd></div><div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Date de début</dt><dd className="mt-1 text-sm font-medium">{displayDate(query.data.subscription.startDate)}</dd></div><div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Date de fin</dt><dd className="mt-1 text-sm font-medium">{displayDate(query.data.subscription.endDate)}</dd></div></dl>
            {query.data.plan?.features.length ? <div className="mt-6 border-t border-slate-100 pt-5"><h3 className="font-semibold text-gym-black">Inclus dans votre formule</h3><ul className="mt-3 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">{query.data.plan.features.map((feature) => <li key={feature}>✓ {feature}</li>)}</ul></div> : null}
          </section>}
  </div>;
}

export function MySubscriptionPage() {
  return dataMode === 'mock' ? <DomainPage collection="subscriptions" description="Votre abonnement de démonstration." /> : <ApiMySubscriptionPage />;
}
