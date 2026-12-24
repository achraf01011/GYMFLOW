import { useForm, type SubmitHandler } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { DomainPage } from '@/features/shared/pages/DomainPage';
import { dataMode } from '@/shared/config/dataMode';
import { apiErrorMessage } from '@/features/shared/utils/apiErrorMessage';
import { useAdminSubscriptionData, useCreateSubscription } from '../hooks/useAdminSubscriptions';

const schema = z.object({
  memberId: z.string().min(1, 'Sélectionnez un membre.'),
  planId: z.string().min(1, 'Sélectionnez une formule.'),
  startDate: z.string().min(1, 'Choisissez une date de début.'),
});
type FormValues = z.infer<typeof schema>;
const inputClass = 'mt-1.5 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-gym-red focus:ring-2 focus:ring-gym-red/20';
const labels: Record<string, string> = { ACTIVE: 'Actif', EXPIRED: 'Expiré', CANCELLED: 'Annulé', PENDING: 'En attente' };
const badgeClass: Record<string, string> = { ACTIVE: 'bg-emerald-50 text-emerald-700', EXPIRED: 'bg-zinc-100 text-zinc-600', CANCELLED: 'bg-red-50 text-red-700', PENDING: 'bg-amber-50 text-amber-700' };
const formatDate = (date: string) => new Intl.DateTimeFormat('fr-MA', { dateStyle: 'medium' }).format(new Date(`${date}T00:00:00`));

function ApiSubscriptionsPage() {
  const { members, plans, subscriptions } = useAdminSubscriptionData();
  const create = useCreateSubscription();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { memberId: '', planId: '', startDate: new Date().toISOString().slice(0, 10) },
  });
  const submit: SubmitHandler<FormValues> = async (values) => {
    try {
      await create.mutateAsync({ memberId: values.memberId, input: { planId: values.planId, startDate: values.startDate } });
      toast.success('Abonnement créé.');
      reset({ memberId: '', planId: '', startDate: new Date().toISOString().slice(0, 10) });
    } catch (error) {
      toast.error(apiErrorMessage(error, 'La création de l’abonnement a échoué.'));
    }
  };
  const loading = members.isPending || plans.isPending;
  const error = members.error ?? plans.error ?? subscriptions.error;

  return <div className="space-y-6">
    <header><p className="text-xs font-bold uppercase tracking-[.2em] text-gym-red">GYMFLOW · Gestion</p><h1 className="mt-2 text-3xl font-bold text-gym-black">Abonnements</h1><p className="mt-2 text-sm text-slate-500">Formules et abonnements des membres du club.</p></header>

    {loading ? <p className="rounded-xl bg-white p-5 text-sm text-slate-500" role="status">Chargement des formules et des membres…</p>
      : error ? <section className="rounded-xl border border-red-200 bg-white p-5" role="alert"><p className="font-semibold text-red-700">Impossible de charger les abonnements.</p><p className="mt-1 text-sm text-slate-600">{apiErrorMessage(error, 'Une erreur est survenue.')}</p></section>
        : <>
          <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Formules disponibles">
            {(plans.data ?? []).map((plan) => <article key={plan.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm font-semibold text-slate-500">{plan.durationDays} jours</p><h2 className="mt-1 text-lg font-bold text-gym-black">{plan.name}</h2>
              <p className="mt-3 text-2xl font-black text-gym-red">{new Intl.NumberFormat('fr-MA', { style: 'currency', currency: plan.currency }).format(plan.price)}</p>
              {plan.features.length > 0 && <ul className="mt-3 space-y-1 text-xs text-slate-600">{plan.features.map((feature) => <li key={feature}>• {feature}</li>)}</ul>}
            </article>)}
            {!plans.data?.length && <p className="rounded-xl bg-white p-5 text-sm text-slate-500">Aucune formule active n’est disponible dans le backend.</p>}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
            <h2 className="text-lg font-bold text-gym-black">Créer un abonnement</h2>
            <p className="mt-1 text-sm text-slate-500">La date de fin et le statut initial sont calculés par le backend à partir de la formule.</p>
            <form className="mt-5 grid gap-4 md:grid-cols-3" onSubmit={handleSubmit(submit)} noValidate>
              <label className="text-sm font-medium">Membre<select className={inputClass} {...register('memberId')}><option value="">Sélectionner un membre</option>{(members.data ?? []).map((member) => <option key={member.id} value={member.id}>{member.firstName} {member.lastName} · {member.email}</option>)}</select>{errors.memberId && <span className="mt-1 block text-xs text-red-700">{errors.memberId.message}</span>}</label>
              <label className="text-sm font-medium">Formule<select className={inputClass} {...register('planId')}><option value="">Sélectionner une formule</option>{(plans.data ?? []).map((plan) => <option key={plan.id} value={plan.id}>{plan.name} · {plan.durationDays} j</option>)}</select>{errors.planId && <span className="mt-1 block text-xs text-red-700">{errors.planId.message}</span>}</label>
              <label className="text-sm font-medium">Date de début<input className={inputClass} type="date" {...register('startDate')} />{errors.startDate && <span className="mt-1 block text-xs text-red-700">{errors.startDate.message}</span>}</label>
              <div className="md:col-span-3"><button disabled={create.isPending || !members.data?.length || !plans.data?.length} className="rounded-lg bg-gym-red px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{create.isPending ? 'Création…' : 'Créer l’abonnement'}</button></div>
            </form>
          </section>

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm" aria-label="Liste des abonnements">
            {subscriptions.isPending ? <p className="p-6 text-sm text-slate-500" role="status">Chargement des abonnements…</p>
              : subscriptions.isError ? <div role="alert" className="p-6"><p className="font-semibold text-red-700">Impossible de charger la liste des abonnements.</p><p className="mt-1 text-sm text-slate-600">{apiErrorMessage(subscriptions.error, 'Une erreur est survenue.')}</p><button className="mt-3 text-sm font-semibold text-gym-red" onClick={() => void subscriptions.refetch()}>Réessayer</button></div>
                : !subscriptions.data?.length ? <p className="p-8 text-center text-sm text-slate-500">Aucun abonnement n’a été créé.</p>
                  : <div className="overflow-x-auto"><table className="w-full min-w-[820px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3">Membre</th><th className="px-4 py-3">Formule</th><th className="px-4 py-3">Prix</th><th className="px-4 py-3">Début</th><th className="px-4 py-3">Fin</th><th className="px-4 py-3">Statut</th></tr></thead><tbody className="divide-y divide-slate-100">{subscriptions.data.map((subscription) => <tr key={subscription.id}><td className="px-4 py-4"><p className="font-semibold">{subscription.member ? `${subscription.member.firstName} ${subscription.member.lastName}` : 'Membre indisponible'}</p><p className="text-xs text-slate-500">{subscription.member?.email ?? subscription.memberId}</p></td><td className="px-4 py-4">{subscription.plan?.name ?? subscription.planId}<p className="text-xs text-slate-500">{subscription.plan?.durationDays ?? '—'} jours</p></td><td className="px-4 py-4">{subscription.plan ? new Intl.NumberFormat('fr-MA', { style: 'currency', currency: subscription.plan.currency }).format(subscription.plan.price) : '—'}</td><td className="px-4 py-4">{formatDate(subscription.startDate)}</td><td className="px-4 py-4">{formatDate(subscription.endDate)}</td><td className="px-4 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${badgeClass[subscription.status]}`}>{labels[subscription.status]}</span></td></tr>)}</tbody></table></div>}
          </section>
        </>}
  </div>;
}

export function AdminSubscriptionsPage() {
  return dataMode === 'mock' ? <DomainPage collection="subscriptions" description="Abonnements de démonstration en mémoire." /> : <ApiSubscriptionsPage />;
}
