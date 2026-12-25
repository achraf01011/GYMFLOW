import { useMemo } from 'react';
import { format, startOfWeek } from 'date-fns';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/useAuth';
import { axiosInstance } from '@/services/axiosInstance';
import { apiErrorMessage } from '@/features/shared/utils/apiErrorMessage';
import type { ClassSession } from '@/features/schedule/types/classSession';
import type { Reservation } from '@/features/reservations/types/reservation';
import { CalendarDays, Clock3, Users, MapPin } from 'lucide-react';

const ROLE = 'COACH';

const sessionStatusLabel: Record<ClassSession['status'], string> = {
  SCHEDULED: 'Programmée',
  CANCELLED: 'Annulée',
  COMPLETED: 'Terminée',
};

const sessionStatusClass: Record<ClassSession['status'], string> = {
  SCHEDULED: 'bg-emerald-50 text-emerald-700',
  CANCELLED: 'bg-zinc-100 text-zinc-600',
  COMPLETED: 'bg-slate-100 text-slate-600',
};

const reservationStatusClass: Record<Reservation['status'], string> = {
  BOOKED: 'bg-emerald-50 text-emerald-700',
  WAITLISTED: 'bg-amber-50 text-amber-700',
  CANCELLED: 'bg-zinc-100 text-zinc-600',
  CHECKED_IN: 'bg-blue-50 text-blue-700',
  NO_SHOW: 'bg-red-50 text-red-700',
};

function mondayOf(value: Date): string {
  return format(startOfWeek(value, { weekStartsOn: 1 }), 'yyyy-MM-dd');
}

export function CoachDashboardPage() {
  const { state } = useAuth();
  const role = state.status === 'authenticated' ? state.user.role : null;
  const userName =
    state.status === 'authenticated'
      ? state.user.name ?? state.user.email?.split('@')[0] ?? 'Coach'
      : 'Coach';

  const weekOf = mondayOf(new Date());
  const enabled = role === ROLE;

  const sessions = useQuery<ClassSession[]>({
    queryKey: ['coach-sessions', weekOf, role],
    queryFn: async () =>
      (await axiosInstance.get<ClassSession[]>('/v1/sessions', {
        params: { weekOf },
      })).data,
    enabled,
  });

  const reservations = useQuery<Reservation[]>({
    queryKey: ['coach-reservations', weekOf, role],
    queryFn: async () => (await axiosInstance.get<Reservation[]>('/v1/bookings')).data,
    enabled,
  });

  // Le backend filtre déjà les séances par email du coach pour le rôle COACH.
  const mySessions = useMemo(() => sessions.data ?? [], [sessions.data]);

  const activeBookings = useMemo(() => {
    if (!reservations.data) return 0;
    const sessionIds = new Set(mySessions.map((s) => s.id));
    return reservations.data.filter(
      (r) =>
        sessionIds.has(r.sessionId) &&
        (r.status === 'BOOKED' || r.status === 'CHECKED_IN'),
    ).length;
  }, [reservations.data, mySessions]);

  const totalCapacity = useMemo(() => mySessions.reduce((sum, s) => sum + s.capacity, 0), [
    mySessions,
  ]);

  const myReservations = useMemo(() => {
    if (!reservations.data) return [];
    const sessionIds = new Set(mySessions.map((s) => s.id));
    return reservations.data.filter((r) => sessionIds.has(r.sessionId));
  }, [reservations.data, mySessions]);

  if (sessions.isPending || reservations.isPending) {
    return (
      <main className="space-y-6 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-[#171717]">
              Mon espace coach
            </h1>
            <p className="mt-1 text-sm text-slate-500">Chargement de vos séances…</p>
          </div>
        </div>
      </main>
    );
  }

  if (sessions.isError || reservations.isError) {
    return (
      <main className="space-y-6 p-6">
        <h1 className="text-3xl font-black tracking-tight text-[#171717]">
          Mon espace coach
        </h1>
        <div role="alert" className="rounded-2xl border border-red-200 bg-white p-6 shadow-sm">
          <p className="font-semibold text-[#C62828]">
            Impossible de charger votre espace.
          </p>
          <p className="mt-1 text-sm text-slate-600">
            {apiErrorMessage(sessions.error ?? reservations.error, 'Une erreur est survenue.')}
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="space-y-8">
      <header className="relative isolate overflow-hidden rounded-[26px] bg-[#151515] px-6 py-8 text-white shadow-xl sm:px-8 sm:py-10">
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/95 via-black/85 to-[#9F1D26]/40" />
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-block h-2 w-2 rounded-full bg-[#E63946]" />
              <p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#ff737c]">
                GYMFLOW · ESPACE COACH
              </p>
            </div>
            <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
              Bonjour, {userName}
            </h1>
            <p className="mt-2 max-w-xl text-sm text-white/70">
              Vos séances de la semaine et les réservations de vos adhérents.
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-md">
            <CalendarDays className="h-5 w-5 text-[#E63946]" />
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
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Mes séances cette semaine
            </p>
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-red-50 text-[#E63946]">
              <CalendarDays className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-4 text-3xl font-black text-[#171717]">{mySessions.length}</p>
          <div className="mt-2 flex items-center gap-2 text-xs font-semibold text-slate-600">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#E63946]" />
            Séances planifiées
          </div>
        </article>

        <article className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Réservations actives
            </p>
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-700">
              <Clock3 className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-4 text-3xl font-black text-[#171717]">{activeBookings}</p>
          <div className="mt-2 flex items-center gap-2 text-xs font-semibold text-slate-600">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-blue-600" />
            Places occupées
          </div>
        </article>

        <article className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Capacité totale
            </p>
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-slate-100 text-slate-700">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-4 text-3xl font-black text-[#171717]">{totalCapacity}</p>
          <div className="mt-2 flex items-center gap-2 text-xs font-semibold text-slate-600">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-slate-600" />
            Places disponibles
          </div>
        </article>

        <article className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Taux d'occupation
            </p>
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-amber-50 text-amber-700">
              <MapPin className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-4 text-3xl font-black text-[#171717]">
            {totalCapacity > 0 ? Math.round((activeBookings / totalCapacity) * 100) : 0}%
          </p>
          <div className="mt-2 flex items-center gap-2 text-xs font-semibold text-slate-600">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-amber-600" />
            Des places actives
          </div>
        </article>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-bold text-[#171717]">Mes séances de la semaine</h2>
            <p className="text-xs text-slate-500">
              Semaine du {format(new Date(weekOf), 'dd MMM yyyy')}.
            </p>
          </div>
        </div>

        {mySessions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <CalendarDays className="mx-auto text-slate-300 mb-3" />
            <p className="text-sm font-medium text-slate-500">
              Aucune séance programmée cette semaine.
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Créez une séance depuis la gestion du planning.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Séance</th>
                  <th className="px-4 py-3">Horaire</th>
                  <th className="px-4 py-3">Salle</th>
                  <th className="px-4 py-3">Places</th>
                  <th className="px-4 py-3">État</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {mySessions.map((session) => (
                  <tr key={session.id} className="hover:bg-slate-50">
                    <td className="px-4 py-4 font-medium">
                      {session.courseTitle ?? 'Séance collective'}
                    </td>
                    <td className="px-4 py-4">
                      {session.startsAt ? (
                        <span className="text-sm block">
                          {new Intl.DateTimeFormat('fr-MA', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          }).format(new Date(session.startsAt))}
                        </span>
                      ) : (
                        <span className="text-sm text-slate-400 block">—</span>
                      )}
                    </td>
                    <td className="px-4 py-4 text-slate-600 text-sm">
                      {session.room ?? 'À confirmer'}
                    </td>
                    <td className="px-4 py-4">
                      {session.bookedSeats ?? 0} / {session.capacity}
                    </td>
                    <td className="px-4 py-4">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${sessionStatusClass[session.status] ?? 'bg-slate-100 text-slate-600'}`}>
                        {sessionStatusLabel[session.status] ?? session.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {myReservations.length > 0 ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 mt-6">
          <h2 className="text-lg font-bold text-[#171717] mb-4">
            Réservations sur mes séances
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Adhérent</th>
                  <th className="px-4 py-3">Séance</th>
                  <th className="px-4 py-3">Statut</th>
                  <th className="px-4 py-3">Réservé le</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {myReservations.slice(0, 8).map((booking) => (
                  <tr key={booking.id} className="hover:bg-slate-50">
                    <td className="px-4 py-4 font-medium">
                      {booking.memberDisplayName ?? 'Adhérent'}
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-600">{booking.sessionId}</td>
                    <td className="px-4 py-4">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${reservationStatusClass[booking.status] ?? 'bg-slate-100 text-slate-600'}`}>
                        {booking.status}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-600">
                      {booking.createdAt ? (
                        <span>
                          {new Intl.DateTimeFormat('fr-MA', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          }).format(new Date(booking.createdAt))}
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </main>
  );
}
