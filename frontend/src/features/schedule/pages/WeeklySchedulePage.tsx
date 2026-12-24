import { useMemo, useState } from 'react';
import { addDays, addWeeks, format, startOfWeek, subWeeks } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CalendarDays, Clock3, MapPin, Users } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/useAuth';
import { apiErrorMessage } from '@/features/shared/utils/apiErrorMessage';
import { sessionsApi } from '../services/sessionsApi';
import type { ClassSession } from '../types/classSession';
import type { Sprint3Actor } from '@/features/classes/services/classesApi';

const hours = Array.from({ length: 16 }, (_, index) => index + 6);
const activeStatuses = new Set(['BOOKED', 'CHECKED_IN', 'WAITLISTED']);

function actorFromAuth(state: ReturnType<typeof useAuth>['state']): Sprint3Actor | null {
  if (state.status !== 'authenticated') return null;
  return { role: state.user.role, userId: String(state.user.id), linkedEntityId: state.user.linkedEntityId };
}

function time(value: string) { return format(new Date(value), 'HH:mm'); }
function sessionTone(session: ClassSession, role?: string) {
  if (session.status === 'CANCELLED') return ['Annulée', 'border-slate-300 bg-slate-100 text-slate-500'];
  if (role === 'ADHERENT' && session.myReservationStatus && activeStatuses.has(session.myReservationStatus)) return ['Réservée', 'border-emerald-200 bg-emerald-50 text-emerald-800'];
  if ((session.availableSeats ?? 0) <= 0) return ['Complet', 'border-amber-200 bg-amber-50 text-amber-800'];
  return ['Places disponibles', 'border-red-100 bg-red-50 text-[#9F1D26]'];
}

function SessionCard({ session, basePath, role }: { session: ClassSession; basePath: string; role?: string }) {
  const [label, tone] = sessionTone(session, role);
  const start = new Date(session.startsAt);
  const end = new Date(session.endsAt);
  const top = (start.getHours() - 6 + start.getMinutes() / 60) * 64;
  const height = Math.max(62, (end.getTime() - start.getTime()) / 3600000 * 64);
  return <Link to={`${basePath}/sessions/${encodeURIComponent(session.id)}`} aria-label={`${session.courseTitle}, ${time(session.startsAt)}, ${label}`} className={`absolute inset-x-1 z-10 overflow-hidden rounded-xl border p-2 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-2.5 ${tone}`} style={{ top, minHeight: height }}>
    <p className="line-clamp-2 text-xs font-extrabold leading-4 sm:text-sm">{session.courseTitle ?? 'Cours collectif'}</p>
    <p className="mt-1 flex items-center gap-1 text-[10px] font-semibold"><Clock3 size={11}/>{time(session.startsAt)}–{time(session.endsAt)}</p>
    <p className="mt-1 hidden truncate text-[10px] sm:block">{session.coachName ?? 'Coach'}</p>
    <p className="mt-1 hidden truncate text-[10px] sm:flex sm:items-center sm:gap-1"><MapPin size={10}/>{session.room || 'Salle à confirmer'}</p>
    <p className="mt-1 flex items-center gap-1 text-[10px] font-semibold"><Users size={10}/>{session.bookedSeats ?? 0}/{session.capacity} · {session.availableSeats ?? 0} libres</p>
    <span className="mt-1 block truncate text-[9px] font-bold uppercase tracking-wide">{label}</span>
  </Link>;
}

export function WeeklySchedulePage() {
  const auth = useAuth();
  const actor = actorFromAuth(auth.state);
  const [anchor, setAnchor] = useState(() => startOfWeek(new Date(), { weekStartsOn: 1 }));
  const weekStart = startOfWeek(anchor, { weekStartsOn: 1 });
  const weekOf = format(weekStart, 'yyyy-MM-dd');
  const days = useMemo(() => Array.from({ length: 7 }, (_, index) => addDays(weekStart, index)), [weekStart]);
  const basePath = actor?.role === 'ADMIN' ? '/admin' : actor?.role === 'COACH' ? '/coach' : '/adherent';
  const query = useQuery({ queryKey: ['sprint3', 'sessions', weekOf, actor?.role, actor?.userId], enabled: !!actor, queryFn: () => sessionsApi.listForWeek(weekOf, actor!) });
  const sessionsByDay = useMemo(() => days.map((day) => (query.data ?? []).filter((session) => format(new Date(session.startsAt), 'yyyy-MM-dd') === format(day, 'yyyy-MM-dd'))), [days, query.data]);
  const title = `${format(weekStart, 'd MMM', { locale: fr })} – ${format(addDays(weekStart, 6), 'd MMM yyyy', { locale: fr })}`;
  const managePath = actor?.role === 'ADMIN' || actor?.role === 'COACH' ? `${basePath}/schedule/manage` : undefined;

  return <main className="space-y-5">
    <header className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-gym-red">GYMFLOW · UC3</p><h1 className="mt-2 text-3xl font-bold text-gym-black">Planning hebdomadaire</h1><p className="mt-2 text-sm text-slate-500">Consultez les séances et leurs disponibilités.</p></div>{managePath && <Link to={managePath} className="rounded-xl bg-gym-black px-4 py-2.5 text-sm font-semibold text-white hover:bg-gym-red">Gérer les séances</Link>}</header>
    <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4" aria-label="Navigation des semaines"><div className="flex items-center gap-2"><button type="button" onClick={() => setAnchor((value) => subWeeks(value, 1))} aria-label="Semaine précédente" className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 hover:bg-slate-50"><ArrowLeft size={17}/></button><button type="button" onClick={() => setAnchor((value) => addWeeks(value, 1))} aria-label="Semaine suivante" className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 hover:bg-slate-50"><ArrowRight size={17}/></button><button type="button" onClick={() => setAnchor(startOfWeek(new Date(), { weekStartsOn: 1 }))} className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold">Cette semaine</button></div><p className="flex items-center gap-2 text-sm font-bold"><CalendarDays size={17} className="text-gym-red"/>{title}</p></section>
    {query.isPending ? <div role="status" className="rounded-2xl border bg-white p-10 text-center text-sm text-slate-500">Chargement du planning…</div> : query.isError ? <div role="alert" className="rounded-2xl border border-red-200 bg-white p-5"><p className="font-semibold text-red-700">Impossible de charger le planning.</p><p className="mt-1 text-sm text-slate-600">{apiErrorMessage(query.error, 'Une erreur est survenue.')}</p><button onClick={() => void query.refetch()} className="mt-3 text-sm font-semibold text-gym-red">Réessayer</button></div> : !query.data?.length ? <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center"><CalendarDays className="mx-auto text-slate-300"/><p className="mt-3 font-semibold">Aucune séance cette semaine</p><p className="mt-1 text-sm text-slate-500">Essayez une autre semaine avec les flèches de navigation.</p></div> : <section className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm" aria-label="Calendrier des séances"><div className="min-w-[1050px]"><div className="grid grid-cols-[56px_repeat(7,minmax(132px,1fr))] border-b border-slate-200 bg-slate-50"><div className="sticky left-0 z-20 bg-slate-50"/><div className="col-span-7 grid grid-cols-7">{days.map((day) => <div key={day.toISOString()} className="border-l border-slate-200 px-2 py-3 text-center"><p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">{format(day, 'EEEE', { locale: fr })}</p><p className={`mt-1 text-sm font-extrabold ${format(day, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd') ? 'text-gym-red' : 'text-slate-900'}`}>{format(day, 'd MMM', { locale: fr })}</p></div>)}</div></div><div className="grid grid-cols-[56px_repeat(7,minmax(132px,1fr))]"><div className="sticky left-0 z-10 bg-white">{hours.map((hour) => <div key={hour} className="h-16 border-b border-slate-100 pr-2 pt-1 text-right text-[10px] text-slate-400">{String(hour).padStart(2, '0')}:00</div>)}</div>{sessionsByDay.map((sessions, dayIndex) => <div key={days[dayIndex].toISOString()} className="relative border-l border-slate-200" style={{ height: hours.length * 64, backgroundImage: 'repeating-linear-gradient(to bottom, transparent 0, transparent 63px, #f1f5f9 63px, #f1f5f9 64px)' }}>{sessions.map((session) => <SessionCard key={session.id} session={session} basePath={basePath} role={actor?.role}/>)}</div>)}</div></div></section>}
    {!query.isPending && !query.isError && !!query.data?.length && <p className="text-xs text-slate-500">Sélectionnez une séance pour consulter ses détails{actor?.role === 'ADHERENT' ? ' et réserver une place' : ''}.</p>}
  </main>;
}
