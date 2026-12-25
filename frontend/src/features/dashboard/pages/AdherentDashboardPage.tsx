import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/useAuth';
import { axiosInstance } from '@/services/axiosInstance';
import { apiErrorMessage } from '@/features/shared/utils/apiErrorMessage';
import { Users, CalendarDays, Clock3, CheckCircle2, Award } from 'lucide-react';
import type { Reservation } from '@/features/reservations/types/reservation';
import type { Subscription } from '@/features/subscriptions/types/subscription';
import type { SubscriptionPlan } from '@/features/subscriptions/types/subscriptionPlan';

const ROLE = 'ADHERENT';

const reservationStatusLabel: Record<Reservation['status'], string> = {
  BOOKED: 'Réservée',
  WAITLISTED: 'Liste d’attente',
  CANCELLED: 'Annulée',
  CHECKED_IN: 'Présent',
  NO_SHOW: 'Absent',
};

const reservationStatusClass: Record<Reservation['status'], string> = {
  BOOKED: 'bg-emerald-50 text-emerald-700',
  WAITLISTED: 'bg-amber-50 text-amber-700',
  CANCELLED: 'bg-zinc-100 text-zinc-600',
  CHECKED_IN: 'bg-blue-50 text-blue-700',
  NO_SHOW: 'bg-red-50 text-red-700',
};

const subscriptionStatusLabel: Record<Subscription['status'], string> = {
  ACTIVE: 'Actif',
  EXPIRED: 'Expiré',
  CANCELLED: 'Annulé',
  PENDING: 'En attente',
};

const subscriptionStatusClass: Record<Subscription['status'], string> = {
  ACTIVE: 'bg-emerald-50 text-emerald-700',
  EXPIRED: 'bg-zinc-100 text-zinc-600',
  CANCELLED: 'bg-red-50 text-red-700',
  PENDING: 'bg-amber-50 text-amber-700',
};

interface MySubscriptionResponse {
  memberId: string;
  subscription: Subscription | null;
  plan: SubscriptionPlan | null;
}

export function AdherentDashboardPage() {
  const { state } = useAuth();
  const userName =
    state.status === 'authenticated'
      ? state.user.name ?? state.user.email?.split('@')[0] ?? 'Adhérent'
      : 'Adhérent';

  const subscription = useQuery<MySubscriptionResponse>({
    queryKey: ['my-subscription'],
    queryFn: async () => (await axiosInstance.get<MySubscriptionResponse>('/v1/me/subscription')).data,
    enabled: state.status === 'authenticated' && state.user.role === ROLE,
  });

  const reservations = useQuery<Reservation[]>({
    queryKey: ['my-reservations'],
    queryFn: async () => (await axiosInstance.get<Reservation[]>('/v1/bookings')).data,
    enabled: state.status === 'authenticated' && state.user.role === ROLE,
  });

  const activeCount = useMemo(() => {
    if (!reservations.data) return 0;
    return reservations.data.filter((r) => r.status === 'BOOKED' || r.status === 'CHECKED_IN').length;
  }, [reservations.data]);

  const upcomingCount = useMemo(() => {
    if (!reservations.data) return 0;
    const now = new Date();
    return reservations.data.filter((r) => {
      if (r.status === 'CANCELLED' || r.status === 'NO_SHOW') return false;
      if (!r.startsAt) return false;
      return new Date(r.startsAt) > now;
    }).length;
  }, [reservations.data]);

  if (subscription.isPending || reservations.isPending) {
    return (
      <main className="space-y-6 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-[#171717]">Mon espace</h1>
            <p className="mt-1 text-sm text-slate-500">Chargement de vos informations…</p>
          </div>
        </div>
      </main>
    );
  }

  if (subscription.isError || reservations.isError) {
    return (
      <main className="space-y-6 p-6">
        <h1 className="text-3xl font-black tracking-tight text-[#171717]">Mon espace</h1>
        <div role="alert" className="rounded-2xl border border-red-200 bg-white p-6 shadow-sm">
          <p className="font-semibold text-[#C62828]">Impossible de charger votre espace.</p>
          <p className="mt-1 text-sm text-slate-600">
            {apiErrorMessage(subscription.error ?? reservations.error, 'Une erreur est survenue.')}
          </p>
        </div>
      </main>
    );
  }

  const sub = subscription.data;
  const subs = sub?.subscription;
  const plan = sub?.plan;
  const myReservations = reservations.data ?? [];

  return (
    <main className="space-y-8">
      <header className="relative isolate overflow-hidden rounded-[26px] bg-[#151515] px-6 py-8 text-white shadow-xl sm:px-8 sm:py-10">
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/95 via-black/85 to-[#9F1D26]/40" />
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-block h-2 w-2 rounded-full bg-[#E63946]" />
              <p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#ff737c]">
                GYMFLOW · ESPACE ADHÉRENT
              </p>
            </div>
            <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Bonjour, {userName}</h1>
            <p className="mt-2 max-w-xl text-sm text-white/70">
              Votre espace personnel : abonnement, réservations et prochaine séance.
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-md">
            <Users className="h-5 w-5 text-[#E63946]" />
            <span className="text-sm font-bold text-white">
              {new Date().toLocaleDateString('fr-FR', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </span>
          </div>
        </div>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Vos indicateurs">
        <article className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Votre abonnement</p>
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-700">
              <Award className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-4 text-3xl font-black text-[#171717]">
            {subs ? subscriptionStatusLabel[subs.status] : 'Aucun'}
          </p>
          {plan ? (
            <div className="mt-2 flex items-center gap-2 text-xs font-semibold text-slate-600">
              <span className={`rounded-full px-2 py-0.5 ${subscriptionStatusClass[subs?.status ?? 'PENDING']}`}>
                {subscriptionStatusLabel[subs?.status ?? 'PENDING']}
              </span>
              <span>· {plan.name}</span>
            </div>
          ) : null}
        </article>

        <article className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Réservations actives</p>
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-700">
              <Clock3 className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-4 text-3xl font-black text-[#171717]">{activeCount}</p>
          <div className="mt-2 flex items-center gap-2 text-xs font-semibold text-slate-600">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-blue-600" />
            Places réservées
          </div>
        </article>

        <article className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">À venir</p>
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-amber-50 text-amber-700">
              <CalendarDays className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-4 text-3xl font-black text-[#171717]">{upcomingCount}</p>
          <div className="mt-2 flex items-center gap-2 text-xs font-semibold text-slate-600">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-amber-600" />
            Séances à venir
          </div>
        </article>

        <article className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Total réservations</p>
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-slate-100 text-slate-700">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-4 text-3xl font-black text-[#171717]">{myReservations.length}</p>
          <div className="mt-2 flex items-center gap-2 text-xs font-semibold text-slate-600">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-slate-600" />
            Cet espace
          </div>
        </article>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-bold text-[#171717]">Mes réservations récentes</h2>
            <p className="text-xs text-slate-500">Vos réservations sur ce club.</p>
          </div>
        </div>

        {myReservations.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <CalendarDays className="mx-auto text-slate-300 mb-3" />
            <p className="text-sm font-medium text-slate-500">Aucune réservation pour le moment.</p>
            <p className="mt-1 text-xs text-slate-400">
              Réservez une séance depuis votre planning pour la voir apparaître ici.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Cours</th>
                  <th className="px-4 py-3">Séance</th>
                  <th className="px-4 py-3">Statut</th>
                  <th className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {myReservations.slice(0, 8).map((booking) => (
                  <tr key={booking.id} className="hover:bg-slate-50">
                    <td className="px-4 py-4 font-medium">{booking.courseTitle ?? 'Séance'}</td>
                    <td className="px-4 py-4">
                      {booking.sessionId ? (
                        <span className="text-xs text-slate-500 block truncate">{booking.sessionId}</span>
                      ) : (
                        <span className="text-xs text-slate-500 block">—</span>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${reservationStatusClass[booking.status] ?? 'bg-slate-100 text-slate-600'}`}>
                        {reservationStatusLabel[booking.status ?? 'CANCELLED']}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-slate-600">
                      {booking.startsAt ? (
                        <span className="text-sm">{new Intl.DateTimeFormat('fr-MA', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        }).format(new Date(booking.startsAt))}</span>
                      ) : (
                        <span className="text-sm text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {subs && plan && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-lg font-bold text-[#171717] mb-4">Détail de votre abonnement</h2>
          <dl className="grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2">
            <div className="col-span-2">
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Formule</dt>
              <dd className="mt-1 text-lg font-black text-[#171717]">{plan.name}</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Prix</dt>
              <dd className="mt-1 text-lg font-black text-[#171717]">
                {new Intl.NumberFormat('fr-MA', { style: 'currency', currency: plan.currency }).format(plan.price)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Durée</dt>
              <dd className="mt-1 text-sm font-medium">{plan.durationDays} jours</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Date de début</dt>
              <dd className="mt-1 text-sm font-medium">
                {new Intl.DateTimeFormat('fr-MA', { dateStyle: 'long' }).format(new Date(`${subs.startDate}T00:00:00`))}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Date de fin</dt>
              <dd className="mt-1 text-sm font-medium">
                {new Intl.DateTimeFormat('fr-MA', { dateStyle: 'long' }).format(new Date(`${subs.endDate}T00:00:00`))}
              </dd>
            </div>
            <div className="col-span-2">
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Statut</dt>
              <dd className="mt-1 flex items-center gap-2">
                <span className={`rounded-full px-2 py-0.5 ${subscriptionStatusClass[subs.status] ?? 'bg-slate-100 text-slate-600'}`}>
                  {subscriptionStatusLabel[subs.status] ?? subs.status}
                </span>
              </dd>
            </div>
            {plan.features?.length ? (
              <div className="col-span-2">
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Inclus</dt>
                <dd className="mt-1 grid gap-1 text-sm text-slate-600 sm:grid-cols-2">
                  {plan.features.map((feature) => (
                    <span key={feature} className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                      {feature}
                    </span>
                  ))}
                </dd>
              </div>
            ) : null}
          </dl>
        </section>
      )}
    </main>
  );
}
