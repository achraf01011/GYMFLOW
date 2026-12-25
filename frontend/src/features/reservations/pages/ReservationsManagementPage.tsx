import { useMemo, useState } from 'react';
import { format, startOfWeek } from 'date-fns';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/useAuth';
import { apiErrorMessage } from '@/features/shared/utils/apiErrorMessage';
import { classesApi, type Sprint3Actor } from '@/features/classes/services/classesApi';
import { bookingsApi } from '../services/bookingsApi';
import { sessionsApi } from '@/features/schedule/services/sessionsApi';
import type { BookingFilters } from '../services/bookingsApi';
import type { ReservationStatus } from '../types/reservation';
import type { ClassSession } from '@/features/schedule/types/classSession';

function actorFromAuth(state: ReturnType<typeof useAuth>['state']): Sprint3Actor | null {
  if (state.status !== 'authenticated') return null;
  return { role: state.user.role, userId: String(state.user.id), linkedEntityId: state.user.linkedEntityId };
}

function mondayOfDate(value: string) {
  return value ? format(startOfWeek(new Date(`${value}T12:00:00`), { weekStartsOn: 1 }), 'yyyy-MM-dd') : undefined;
}

const statusLabel: Record<ReservationStatus, string> = { BOOKED: 'Réservée', WAITLISTED: 'Liste d’attente', CANCELLED: 'Annulée', CHECKED_IN: 'Présent', NO_SHOW: 'Absent' };
const statusStyle: Record<ReservationStatus, string> = { BOOKED: 'bg-emerald-50 text-emerald-700', WAITLISTED: 'bg-amber-50 text-amber-700', CANCELLED: 'bg-zinc-100 text-zinc-600', CHECKED_IN: 'bg-blue-50 text-blue-700', NO_SHOW: 'bg-red-50 text-red-700' };

const inputClass = 'mt-1.5 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-gym-red focus:ring-2 focus:ring-gym-red/20';

function sessionLabel(session: ClassSession) {
  const start = new Date(session.startsAt);
  const dateStr = new Intl.DateTimeFormat('fr-MA', { dateStyle: 'medium', timeStyle: 'short' }).format(start);
  return `${session.courseTitle ?? 'Cours'} — ${dateStr}`;
}

export function ReservationsManagementPage() {
  const auth = useAuth();
  const actor = actorFromAuth(auth.state);
  const [sessionId, setSessionId] = useState('');
  const [classId, setClassId] = useState('');
  const [dateInWeek, setDateInWeek] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<'ALL' | ReservationStatus>('ALL');
  const [sessionSearch, setSessionSearch] = useState('');
  const weekOf = useMemo(() => mondayOfDate(dateInWeek), [dateInWeek]);
  const filters = useMemo<BookingFilters>(() => ({ sessionId: sessionId.trim() || undefined, classId: classId || undefined, weekOf }), [classId, sessionId, weekOf]);

  const query = useQuery({
    queryKey: ['sprint3', 'bookings', actor?.role, actor?.userId, filters],
    queryFn: () => filters.sessionId && actor?.role !== 'ADHERENT' && !filters.classId && !filters.weekOf
      ? bookingsApi.listForSession(filters.sessionId, actor!)
      : bookingsApi.list(filters, actor!),
  });

  const courses = useQuery({ queryKey: ['sprint3', 'classes'], queryFn: () => classesApi.list(actor!) });

  // Load sessions for the selected week or current week
  const sessionWeekOf = weekOf ?? format(startOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd');
  const sessions = useQuery({
    queryKey: ['sprint3', 'sessions-for-filter', sessionWeekOf, actor?.role, actor?.userId],
    queryFn: () => sessionsApi.listForWeek(sessionWeekOf, actor!),
    enabled: !!actor,
  });

  const filteredSessions = useMemo(() => {
    const term = sessionSearch.toLowerCase();
    return (sessions.data ?? []).filter((s) => {
      if (!term) return true;
      return (s.courseTitle ?? '').toLowerCase().includes(term) ||
        new Intl.DateTimeFormat('fr-MA', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(s.startsAt)).toLowerCase().includes(term);
    });
  }, [sessions.data, sessionSearch]);

  const visible = useMemo(() => (query.data ?? []).filter((booking) =>
    (status === 'ALL' || booking.status === status)
    && `${booking.courseTitle} ${booking.memberDisplayName ?? ''} ${booking.memberId} ${booking.sessionId}`.toLowerCase().includes(search.toLowerCase())), [query.data, search, status]);

  const title = actor?.role === 'ADHERENT' ? 'Mes réservations' : actor?.role === 'COACH' ? 'Réservations de mes séances' : 'Réservations du club';

  const resetFilters = () => {
    setSessionId('');
    setClassId('');
    setDateInWeek('');
    setSearch('');
    setStatus('ALL');
    setSessionSearch('');
  };

  return <div className="space-y-6">
    <header><h1 className="text-3xl font-bold text-gym-black">{title}</h1><p className="mt-2 text-sm text-slate-500">{actor?.role === 'ADMIN' ? 'Consultez toutes les réservations et filtrez par cours, séance ou semaine.' : actor?.role === 'COACH' ? 'Les résultats sont limités aux séances dont vous êtes responsable.' : 'Consultez les réservations associées à votre compte.'}</p></header>
    <section className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 xl:grid-cols-4">
      <label className="text-sm font-medium">Rechercher<input className={inputClass} value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cours, membre, identifiant…" /></label>
      <label className="text-sm font-medium">Cours<select className={inputClass} value={classId} onChange={(event) => setClassId(event.target.value)}><option value="">Tous les cours</option>{(courses.data ?? []).map((course) => <option key={course.id} value={course.id}>{course.name}</option>)}</select></label>
      <label className="text-sm font-medium">Séance
        <input className={inputClass} value={sessionSearch} onChange={(event) => setSessionSearch(event.target.value)} placeholder="Rechercher une séance…" />
        <select className={inputClass} value={sessionId} onChange={(event) => setSessionId(event.target.value)}>
          <option value="">Toutes les séances</option>
          {filteredSessions.map((session) => <option key={session.id} value={session.id}>{sessionLabel(session)}</option>)}
        </select>
      </label>
      <label className="text-sm font-medium">Semaine (choisir un jour)<input className={inputClass} type="date" value={dateInWeek} onChange={(event) => setDateInWeek(event.target.value)} /></label>
      <label className="text-sm font-medium">Statut<select className={inputClass} value={status} onChange={(event) => setStatus(event.target.value as 'ALL' | ReservationStatus)}><option value="ALL">Tous les statuts</option>{(Object.keys(statusLabel) as ReservationStatus[]).map((value) => <option key={value} value={value}>{statusLabel[value]}</option>)}</select></label>
      <div className="flex items-end"><button className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold" onClick={resetFilters}>Effacer les filtres</button></div>
    </section>
    {courses.isError && <p role="alert" className="rounded-xl border border-red-200 bg-white p-4 text-sm text-red-700">Impossible de charger le catalogue de cours : {apiErrorMessage(courses.error, 'Une erreur est survenue.')}</p>}
    {sessions.isError && <p role="alert" className="rounded-xl border border-red-200 bg-white p-4 text-sm text-red-700">Impossible de charger les séances : {apiErrorMessage(sessions.error, 'Une erreur est survenue.')}</p>}
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm" aria-label="Liste des réservations">
      {query.isPending ? <p role="status" className="p-6 text-sm text-slate-500">Chargement des réservations…</p>
        : query.isError ? <div role="alert" className="p-6"><p className="font-semibold text-red-700">Impossible de charger les réservations.</p><p className="mt-1 text-sm text-slate-600">{apiErrorMessage(query.error, 'Une erreur est survenue.')}</p><button className="mt-3 text-sm font-semibold text-gym-red" onClick={() => void query.refetch()}>Réessayer</button></div>
          : !visible.length ? <p className="p-8 text-center text-sm text-slate-500">Aucune réservation ne correspond aux filtres.</p>
            : <div className="overflow-x-auto"><table className="w-full min-w-[880px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3">Membre</th><th className="px-4 py-3">Cours</th><th className="px-4 py-3">Séance</th><th className="px-4 py-3">Statut</th><th className="px-4 py-3">Réservation</th></tr></thead><tbody className="divide-y divide-slate-100">{visible.map((booking) => <tr key={booking.id}><td className="px-4 py-4"><p className="font-semibold">{actor?.role === 'ADHERENT' ? 'Vous' : booking.memberDisplayName ?? 'Membre'}</p><p className="text-xs text-slate-500">{actor?.role === 'ADHERENT' ? '' : booking.memberId}</p></td><td className="px-4 py-4 font-medium">{booking.courseTitle}</td><td className="px-4 py-4">{new Intl.DateTimeFormat('fr-MA', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(booking.startsAt))}<p className="text-xs text-slate-500">Séance · {booking.sessionId}</p></td><td className="px-4 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyle[booking.status]}`}>{statusLabel[booking.status]}</span>{booking.cancellationReason && <p className="mt-1 text-xs text-slate-500">{booking.cancellationReason === 'SESSION_CANCELLED' ? 'Séance annulée' : 'Annulation adhérent'}</p>}</td><td className="px-4 py-4 text-slate-500">{new Intl.DateTimeFormat('fr-MA', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(booking.createdAt))}</td></tr>)}</tbody></table></div>}
    </section>
  </div>;
}