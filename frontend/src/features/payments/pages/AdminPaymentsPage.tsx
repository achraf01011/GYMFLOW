import { useState } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { DomainPage } from '@/features/shared/pages/DomainPage';
import { dataMode } from '@/shared/config/dataMode';
import { fetchAllMembers } from '@/features/members/services/fetchAllMembers';
import { apiErrorMessage } from '@/features/shared/utils/apiErrorMessage';
import { subscriptionApiService } from '@/features/subscriptions/services/subscriptionApiService';
import type { PaymentMethod, PaymentStatus } from '../services/paymentApiService';
import { useCreatePayment, usePayments } from '../hooks/usePayments';
import type { Subscription } from '@/features/subscriptions/types/subscription';

const schema = z.object({
  memberId: z.string().min(1, 'Sélectionnez un membre.'),
  subscriptionId: z.string(),
  amount: z.coerce.number().finite('Saisissez un montant valide.').positive('Le montant doit être supérieur à zéro.'),
  method: z.enum(['CASH', 'CARD', 'BANK_TRANSFER', 'ONLINE']),
  status: z.enum(['PAID', 'PENDING', 'FAILED', 'REFUNDED']),
  reference: z.string().max(120, '120 caractères maximum.'),
});
type FormValues = z.infer<typeof schema>;
const inputClass = 'mt-1.5 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-gym-red focus:ring-2 focus:ring-gym-red/20';
const methodLabel: Record<PaymentMethod, string> = { CASH: 'Espèces', CARD: 'Carte', BANK_TRANSFER: 'Virement', ONLINE: 'En ligne' };
const statusLabel: Record<PaymentStatus, string> = { PAID: 'Payé', PENDING: 'En attente', FAILED: 'Échoué', REFUNDED: 'Remboursé' };
const statusClass: Record<PaymentStatus, string> = { PAID: 'bg-emerald-50 text-emerald-700', PENDING: 'bg-amber-50 text-amber-700', FAILED: 'bg-red-50 text-red-700', REFUNDED: 'bg-zinc-100 text-zinc-600' };

function ApiPaymentsPage() {
  const [page, setPage] = useState(1);
  const pageSize = 20;
  const payments = usePayments(page, pageSize);
  const references = useQuery({
    queryKey: ['admin-payment-references'],
    queryFn: async () => {
      const members = await fetchAllMembers();
      const subscriptions: Subscription[] = [];
      for (let index = 0; index < members.length; index += 10) {
        const batch = members.slice(index, index + 10);
        subscriptions.push(...(await Promise.all(batch.map((member) => subscriptionApiService.listForMember(member.id)))).flat());
      }
      return { members, subscriptions };
    },
  });
  const create = useCreatePayment();
  const { register, handleSubmit, watch, reset, setValue, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { memberId: '', subscriptionId: '', amount: 0, method: 'CASH', status: 'PAID', reference: '' },
  });
  const selectedMember = watch('memberId');
  const eligibleSubscriptions = (references.data?.subscriptions ?? []).filter((item) => item.memberId === selectedMember);
  const submit: SubmitHandler<FormValues> = async (values) => {
    try {
      await create.mutateAsync({
        memberId: values.memberId,
        subscriptionId: values.subscriptionId || null,
        amount: values.amount,
        currency: 'MAD',
        method: values.method,
        status: values.status,
        reference: values.reference.trim() || undefined,
      });
      toast.success('Paiement enregistré.');
      reset({ memberId: '', subscriptionId: '', amount: 0, method: 'CASH', status: 'PAID', reference: '' });
    } catch (error) {
      toast.error(apiErrorMessage(error, 'La création du paiement a échoué.'));
    }
  };
  const error = payments.error ?? references.error;
  const totalPages = Math.max(1, Math.ceil((payments.data?.total ?? 0) / pageSize));
  const memberById = new Map((references.data?.members ?? []).map((member) => [member.id, member]));
  const subscriptionById = new Map((references.data?.subscriptions ?? []).map((subscription) => [subscription.id, subscription]));

  return <div className="space-y-6">
    <header><p className="text-xs font-bold uppercase tracking-[.2em] text-gym-red">GYMFLOW · Gestion</p><h1 className="mt-2 text-3xl font-bold text-gym-black">Paiements</h1><p className="mt-2 text-sm text-slate-500">Historique et saisie des paiements enregistrés.</p></header>
    {error ? <section className="rounded-xl border border-red-200 bg-white p-5" role="alert"><p className="font-semibold text-red-700">Impossible de charger les données de paiement.</p><p className="mt-1 text-sm text-slate-600">{apiErrorMessage(error, 'Une erreur est survenue.')}</p></section> : <>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <h2 className="text-lg font-bold text-gym-black">Enregistrer un paiement</h2>
        <p className="mt-1 text-sm text-slate-500">Le backend accepte MAD et enregistre le statut indiqué.</p>
        {references.isPending ? <p className="mt-4 text-sm text-slate-500" role="status">Chargement des membres et abonnements…</p> : <form className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3" onSubmit={handleSubmit(submit)} noValidate>
          <label className="text-sm font-medium">Membre<select className={inputClass} {...register('memberId', { onChange: () => setValue('subscriptionId', '') })}><option value="">Sélectionner un membre</option>{(references.data?.members ?? []).map((member) => <option key={member.id} value={member.id}>{member.firstName} {member.lastName} · {member.email}</option>)}</select>{errors.memberId && <span className="mt-1 block text-xs text-red-700">{errors.memberId.message}</span>}</label>
          <label className="text-sm font-medium">Abonnement associé<select className={inputClass} disabled={!selectedMember} {...register('subscriptionId')}><option value="">Aucun abonnement associé</option>{eligibleSubscriptions.map((subscription) => <option key={subscription.id} value={subscription.id}>{subscription.id} · {subscription.status}</option>)}</select></label>
          <label className="text-sm font-medium">Montant (MAD)<input className={inputClass} min="0.01" step="0.01" type="number" {...register('amount')} />{errors.amount && <span className="mt-1 block text-xs text-red-700">{errors.amount.message}</span>}</label>
          <label className="text-sm font-medium">Mode de paiement<select className={inputClass} {...register('method')}>{(Object.keys(methodLabel) as PaymentMethod[]).map((method) => <option key={method} value={method}>{methodLabel[method]}</option>)}</select></label>
          <label className="text-sm font-medium">Statut<select className={inputClass} {...register('status')}>{(Object.keys(statusLabel) as PaymentStatus[]).map((status) => <option key={status} value={status}>{statusLabel[status]}</option>)}</select></label>
          <label className="text-sm font-medium">Référence (facultatif)<input className={inputClass} maxLength={120} {...register('reference')} />{errors.reference && <span className="mt-1 block text-xs text-red-700">{errors.reference.message}</span>}</label>
          <div className="sm:col-span-2 xl:col-span-3"><button disabled={create.isPending || !references.data?.members.length} className="rounded-lg bg-gym-red px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{create.isPending ? 'Enregistrement…' : 'Enregistrer le paiement'}</button></div>
        </form>}
      </section>
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm" aria-label="Historique des paiements">
        {payments.isPending ? <p className="p-6 text-sm text-slate-500" role="status">Chargement des paiements…</p>
          : payments.isError ? <div className="p-6" role="alert"><p className="font-semibold text-red-700">Impossible de charger les paiements.</p><p className="mt-1 text-sm text-slate-600">{apiErrorMessage(payments.error, 'Une erreur est survenue.')}</p><button className="mt-3 text-sm font-semibold text-gym-red" onClick={() => void payments.refetch()}>Réessayer</button></div>
            : !payments.data?.items.length ? <p className="p-8 text-center text-sm text-slate-500">Aucun paiement enregistré.</p>
              : <><div className="overflow-x-auto"><table className="w-full min-w-[850px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3">Membre</th><th className="px-4 py-3">Abonnement</th><th className="px-4 py-3">Montant</th><th className="px-4 py-3">Mode</th><th className="px-4 py-3">Statut</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Référence</th></tr></thead><tbody className="divide-y divide-slate-100">{payments.data.items.map((payment) => { const member = memberById.get(payment.memberId); const subscription = payment.subscriptionId ? subscriptionById.get(payment.subscriptionId) : undefined; return <tr key={payment.id}><td className="px-4 py-4"><p className="font-semibold">{member ? `${member.firstName} ${member.lastName}` : 'Membre indisponible'}</p><p className="text-xs text-slate-500">{member?.email ?? payment.memberId}</p></td><td className="max-w-44 truncate px-4 py-4" title={payment.subscriptionId ?? undefined}>{subscription ? `${subscription.id} · ${subscription.status}` : payment.subscriptionId ?? '—'}</td><td className="px-4 py-4 font-semibold">{new Intl.NumberFormat('fr-MA', { style: 'currency', currency: payment.currency }).format(payment.amount)}</td><td className="px-4 py-4">{methodLabel[payment.method]}</td><td className="px-4 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass[payment.status]}`}>{statusLabel[payment.status]}</span></td><td className="px-4 py-4 text-slate-500">Non fournie par le backend</td><td className="px-4 py-4">{payment.reference ?? '—'}</td></tr>; })}</tbody></table></div>
                <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-3 text-sm"><p className="text-slate-500">{payments.data.total} paiement(s) · Page {page} / {totalPages}</p><div className="flex gap-2"><button className="rounded-lg border px-3 py-1.5 disabled:opacity-40" disabled={page <= 1 || payments.isFetching} onClick={() => setPage((current) => current - 1)}>Précédent</button><button className="rounded-lg border px-3 py-1.5 disabled:opacity-40" disabled={page >= totalPages || payments.isFetching} onClick={() => setPage((current) => current + 1)}>Suivant</button></div></footer></>}
      </section>
    </>}
  </div>;
}

export function AdminPaymentsPage() {
  return dataMode === 'mock' ? <DomainPage collection="payments" description="Paiements de démonstration en mémoire." /> : <ApiPaymentsPage />;
}
