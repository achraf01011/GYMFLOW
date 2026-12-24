import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, Clock3, MapPin, Users } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/useAuth';
import { classesApi, type Sprint3Actor } from '@/features/classes/services/classesApi';
import { apiErrorMessage } from '@/features/shared/utils/apiErrorMessage';
import { bookingsApi } from '../services/bookingsApi';
import { bookingErrorMessage } from '../services/bookingErrorMessage';
import { sessionsApi } from '@/features/schedule/services/sessionsApi';

function actorFromAuth(state: ReturnType<typeof useAuth>['state']): Sprint3Actor | null {
  if (state.status !== 'authenticated') return null;
  return { role: state.user.role, userId: String(state.user.id), linkedEntityId: state.user.linkedEntityId };
}

const dateTime = (value: string) => new Intl.DateTimeFormat('fr-MA', { dateStyle: 'long', timeStyle: 'short' }).format(new Date(value));

export function SessionDetailsPage() {
  const { sessionId = '' } = useParams();
  const auth = useAuth();
  const actor = actorFromAuth(auth.state);
  const client = useQueryClient();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const session = useQuery({ queryKey: ['sprint3', 'session', sessionId, actor?.role, actor?.userId], enabled: !!sessionId && !!actor, queryFn: () => sessionsApi.getById(sessionId, actor!) });
  const courses = useQuery({ queryKey: ['sprint3', 'classes'], enabled: !!actor, queryFn: () => classesApi.list(actor!) });
  const myBookings = useQuery({ queryKey: ['sprint3', 'bookings', actor?.role, actor?.userId, { sessionId }], enabled: actor?.role === 'ADHERENT', queryFn: () => bookingsApi.list({ sessionId }, actor!) });
  const currentBooking = myBookings.data?.find((booking) => ['BOOKED', 'WAITLISTED', 'CHECKED_IN'].includes(booking.status));
  const course = courses.data?.find((item) => item.id === session.data?.classId);
  const reserve = useMutation({ mutationFn: () => bookingsApi.create(sessionId, actor!), onSuccess: async () => { await client.invalidateQueries({ queryKey: ['sprint3', 'sessions'] }); await client.invalidateQueries({ queryKey: ['sprint3', 'session', sessionId] }); await client.invalidateQueries({ queryKey: ['sprint3', 'bookings'] }); } });
  const cancel = useMutation({ mutationFn: () => bookingsApi.cancel(currentBooking!.id, actor!), onSuccess: async () => { await client.invalidateQueries({ queryKey: ['sprint3', 'sessions'] }); await client.invalidateQueries({ queryKey: ['sprint3', 'session', sessionId] }); await client.invalidateQueries({ queryKey: ['sprint3', 'bookings'] }); setConfirmCancel(false); } });
  const basePath = actor?.role === 'ADMIN' ? '/admin' : actor?.role === 'COACH' ? '/coach' : '/adherent';
  const canReserve = actor?.role === 'ADHERENT' && session.data?.status === 'SCHEDULED' && (session.data.availableSeats ?? 0) > 0 && !currentBooking;
  const canCancel = actor?.role === 'ADHERENT' && currentBooking && ['BOOKED', 'WAITLISTED'].includes(currentBooking.status);

  if (session.isPending) return <div role="status" className="rounded-2xl border bg-white p-8 text-sm text-slate-500">Chargement des détails de la séance…</div>;
  if (session.isError) return <div role="alert" className="rounded-2xl border border-red-200 bg-white p-6"><p className="font-semibold text-red-700">Impossible de charger cette séance.</p><p className="mt-1 text-sm text-slate-600">{apiErrorMessage(session.error, 'Une erreur est survenue.')}</p><Link to={`${basePath}/${actor?.role === 'ADHERENT' ? 'classes' : 'schedule'}`} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-gym-red"><ArrowLeft size={15}/>Retour au planning</Link></div>;
  const value = session.data;
  return <main className="mx-auto max-w-3xl space-y-5">
    <Link to={`${basePath}/${actor?.role === 'ADHERENT' ? 'classes' : 'schedule'}`} className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-gym-red"><ArrowLeft size={16}/>Retour au planning</Link>
    <article className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"><div className="bg-[#171717] p-6 text-white sm:p-8"><p className="text-xs font-bold uppercase tracking-[.2em] text-[#ff737c]">DÉTAIL DE LA SÉANCE</p><h1 className="mt-2 text-3xl font-black">{value.courseTitle ?? course?.name ?? 'Cours collectif'}</h1><p className="mt-2 text-sm text-white/65">{course?.description ?? 'Séance collective GYMFLOW.'}</p><span className={`mt-5 inline-flex rounded-full px-3 py-1 text-xs font-bold ${value.status === 'CANCELLED' ? 'bg-white/10 text-white/70' : value.status === 'COMPLETED' ? 'bg-white/10 text-white/70' : 'bg-emerald-400/15 text-emerald-200'}`}>{value.status === 'CANCELLED' ? 'Séance annulée' : value.status === 'COMPLETED' ? 'Séance terminée' : 'Séance programmée'}</span></div>
      <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-7"><div className="flex gap-3 rounded-xl bg-slate-50 p-4"><CalendarDays className="shrink-0 text-gym-red" size={19}/><div><p className="text-xs font-semibold uppercase text-slate-400">Date et heure</p><p className="mt-1 text-sm font-bold">{dateTime(value.startsAt)}</p><p className="mt-1 text-xs text-slate-500">Fin à {new Intl.DateTimeFormat('fr-MA', { timeStyle: 'short' }).format(new Date(value.endsAt))}</p></div></div><div className="flex gap-3 rounded-xl bg-slate-50 p-4"><Clock3 className="shrink-0 text-gym-red" size={19}/><div><p className="text-xs font-semibold uppercase text-slate-400">Coach</p><p className="mt-1 text-sm font-bold">{value.coachName ?? 'Coach GYMFLOW'}</p></div></div><div className="flex gap-3 rounded-xl bg-slate-50 p-4"><MapPin className="shrink-0 text-gym-red" size={19}/><div><p className="text-xs font-semibold uppercase text-slate-400">Salle</p><p className="mt-1 text-sm font-bold">{value.room || 'À confirmer'}</p></div></div><div className="flex gap-3 rounded-xl bg-slate-50 p-4"><Users className="shrink-0 text-gym-red" size={19}/><div><p className="text-xs font-semibold uppercase text-slate-400">Places</p><p className="mt-1 text-sm font-bold">{value.bookedSeats ?? 0} réservées sur {value.capacity}</p><p className="mt-1 text-xs text-slate-500">{value.availableSeats ?? 0} disponible(s)</p></div></div></div>
      {actor?.role === 'ADHERENT' && <div className="border-t border-slate-100 p-5 sm:p-7">{myBookings.isError && <p role="alert" className="mb-3 text-sm text-red-700">Impossible de vérifier vos réservations : {apiErrorMessage(myBookings.error, 'Une erreur est survenue.')}</p>}{currentBooking && <p className="mb-3 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">Votre statut : {currentBooking.status === 'WAITLISTED' ? 'liste d’attente' : currentBooking.status === 'CHECKED_IN' ? 'présent' : 'réservé'}.</p>}{reserve.isError && <p role="alert" className="mb-3 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-800">{bookingErrorMessage(reserve.error, 'La réservation a échoué.')}</p>}{cancel.isError && <p role="alert" className="mb-3 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-800">{bookingErrorMessage(cancel.error, 'L’annulation a échoué.')}</p>}{canReserve && <button disabled={reserve.isPending || myBookings.isPending} onClick={() => reserve.mutate()} className="w-full rounded-xl bg-gym-red px-5 py-3 font-bold text-white transition hover:bg-[#c62828] disabled:opacity-50">{reserve.isPending ? 'Réservation…' : 'Réserver cette séance'}</button>}{canCancel && <button disabled={cancel.isPending} onClick={() => setConfirmCancel(true)} className="w-full rounded-xl border border-slate-300 px-5 py-3 font-bold text-slate-700 hover:border-red-300 hover:text-red-700 disabled:opacity-50">Annuler ma réservation</button>}{!currentBooking && !canReserve && !myBookings.isPending && <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">La réservation n’est pas disponible pour cette séance.</p>}{currentBooking && !canCancel && currentBooking.status === 'CHECKED_IN' && <p className="text-sm text-slate-500">Cette réservation ne peut plus être annulée.</p>}</div>}
    </article>
    {confirmCancel && <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" role="presentation"><section role="dialog" aria-modal="true" aria-labelledby="cancel-heading" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"><h2 id="cancel-heading" className="text-lg font-bold">Annuler cette réservation ?</h2><p className="mt-2 text-sm text-slate-600">La place sera libérée et l’annulation restera visible dans votre historique.</p><div className="mt-5 flex justify-end gap-2"><button onClick={() => setConfirmCancel(false)} className="rounded-lg border px-4 py-2 text-sm font-semibold">Garder ma place</button><button disabled={cancel.isPending} onClick={() => cancel.mutate()} className="rounded-lg bg-gym-red px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{cancel.isPending ? 'Annulation…' : 'Confirmer'}</button></div></section></div>}
  </main>;
}
