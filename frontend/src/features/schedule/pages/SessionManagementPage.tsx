import { useMemo, useState } from 'react';
import { format, startOfWeek } from 'date-fns';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/useAuth';
import { mockCoaches } from '@/features/coaches/mocks/coaches';
import { mockUsers } from '@/features/auth/mocks/users';
import { apiErrorMessage } from '@/features/shared/utils/apiErrorMessage';
import { dataMode } from '@/shared/config/dataMode';
import { classesApi, type Sprint3Actor } from '@/features/classes/services/classesApi';
import { sessionsApi } from '../services/sessionsApi';
import type { ClassSessionInput } from '../types/classSession';

const schema = z.object({
  classId: z.string().min(1, 'Sélectionnez un cours.'),
  coachId: z.string().min(1, 'Sélectionnez ou saisissez un coach.'),
  locationId: z.string().min(1, 'Saisissez un identifiant de club.'),
  room: z.string().max(100, '100 caractères maximum.'),
  startsAt: z.string().min(1, 'Choisissez une date et une heure.'),
  endsAt: z.string().min(1, 'Choisissez une date et une heure.'),
  capacity: z.coerce.number().int('Saisissez un nombre entier.').min(1, 'La capacité minimale est 1.'),
}).refine((value) => new Date(value.endsAt) > new Date(value.startsAt), { path: ['endsAt'], message: 'La fin doit être après le début.' });
type FormValues = z.infer<typeof schema>;
const inputClass = 'mt-1.5 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-gym-red focus:ring-2 focus:ring-gym-red/20';
const defaultLocationId = mockCoaches[0]?.locationId ?? '';
const queryKey = ['sprint3', 'sessions'] as const;

function actorFromAuth(state: ReturnType<typeof useAuth>['state']): Sprint3Actor | null {
  if (state.status !== 'authenticated') return null;
  return { role: state.user.role, userId: String(state.user.id), linkedEntityId: state.user.linkedEntityId };
}

function mondayToday() {
  return format(startOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd');
}

function localDateTime(iso?: string) {
  if (!iso) return '';
  const value = new Date(iso);
  return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}T${String(value.getHours()).padStart(2, '0')}:${String(value.getMinutes()).padStart(2, '0')}`;
}

function toIso(value: string) {
  return new Date(value).toISOString();
}

export function SessionManagementPage() {
  const auth = useAuth();
  const actor = actorFromAuth(auth.state);
  const client = useQueryClient();
  const [weekOf, setWeekOf] = useState(mondayToday());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [cancelId, setCancelId] = useState<string | null>(null);
  const courses = useQuery({ queryKey: ['sprint3', 'classes'], queryFn: () => classesApi.list(actor!) });
  const sessions = useQuery({ queryKey: [...queryKey, weekOf], queryFn: () => sessionsApi.listForWeek(weekOf, actor!) });
  const visibleSessions = useMemo(() => (sessions.data ?? []).filter((session) => actor?.role !== 'COACH' || dataMode === 'api' || session.coachId === actor.linkedEntityId || session.coachId === actor.userId), [actor, sessions.data]);
  const initialCoachId = actor?.role === 'COACH'
    ? dataMode === 'mock' ? (mockCoaches.find((coach) => coach.userId === actor.userId)?.id ?? actor.linkedEntityId ?? actor.userId) : actor.linkedEntityId ?? actor.userId
    : '';
  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { classId: '', coachId: initialCoachId, locationId: defaultLocationId, room: '', startsAt: '', endsAt: '', capacity: 12 } });
  const inputFromForm = (value: FormValues): ClassSessionInput => ({ ...value, startsAt: toIso(value.startsAt), endsAt: toIso(value.endsAt) });
  const resetForm = () => { setEditingId(null); form.reset({ classId: '', coachId: actor?.role === 'COACH' ? actor.linkedEntityId ?? actor.userId : '', locationId: defaultLocationId, room: '', startsAt: '', endsAt: '', capacity: 12 }); };
  const create = useMutation({ mutationFn: (input: ClassSessionInput) => sessionsApi.create(input, actor!), onSuccess: async () => { await client.invalidateQueries({ queryKey }); await client.invalidateQueries({ queryKey: ['sprint3', 'bookings'] }); toast.success('Séance créée.'); resetForm(); } });
  const update = useMutation({ mutationFn: ({ id, input }: { id: string; input: ClassSessionInput }) => sessionsApi.update(id, input, actor!), onSuccess: async () => { await client.invalidateQueries({ queryKey: ['sprint3'] }); toast.success('Séance modifiée.'); resetForm(); } });
  const cancel = useMutation({ mutationFn: (id: string) => sessionsApi.cancel(id, actor!), onSuccess: async () => { await client.invalidateQueries({ queryKey: ['sprint3'] }); toast.success('Séance annulée. Les réservations sont conservées dans l’historique.'); setCancelId(null); } });
  const submit: SubmitHandler<FormValues> = async (value) => {
    try {
      const input = inputFromForm(value);
      if (editingId) await update.mutateAsync({ id: editingId, input });
      else await create.mutateAsync(input);
    } catch (error) { toast.error(apiErrorMessage(error, 'Impossible d’enregistrer la séance.')); }
  };
  const startEdit = (session: NonNullable<typeof sessions.data>[number]) => {
    setEditingId(session.id);
    form.reset({ classId: session.classId, coachId: session.coachId, locationId: session.locationId, room: session.room ?? '', startsAt: localDateTime(session.startsAt), endsAt: localDateTime(session.endsAt), capacity: session.capacity });
    document.getElementById('session-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const loadError = sessions.error ?? courses.error;
  const busy = create.isPending || update.isPending;

  return <div className="space-y-6">
    <header className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-gym-red">GYMFLOW · UC7</p><h1 className="mt-2 text-3xl font-bold text-gym-black">Gestion des séances</h1><p className="mt-2 text-sm text-slate-500">Créez et gérez les occurrences planifiées. L’annulation conserve les réservations dans l’historique.</p></div><Link to={actor?.role === 'ADMIN' ? '/admin/schedule' : '/coach/schedule'} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold hover:border-gym-red">Voir le planning</Link></header>
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><label className="text-sm font-medium">Semaine de gestion (date du lundi)<input className={`${inputClass} max-w-xs`} type="date" value={weekOf} onChange={(event) => setWeekOf(event.target.value)} /></label></section>
    <section id="session-form" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-lg font-bold">{editingId ? 'Modifier une séance' : 'Créer une séance'}</h2><p className="mt-1 text-sm text-slate-500">Les compteurs de places sont calculés par le service et ne sont pas modifiables ici.</p></div>{editingId && <button type="button" onClick={resetForm} className="rounded-lg border px-3 py-2 text-sm">Annuler la modification</button>}</div>
      {courses.isError && <p role="alert" className="mt-4 text-sm text-red-700">Impossible de charger les cours : {apiErrorMessage(courses.error, 'Une erreur est survenue.')}</p>}
      <form className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4" onSubmit={form.handleSubmit(submit)} noValidate>
        <label className="text-sm font-medium">Cours<select className={inputClass} {...form.register('classId')}><option value="">Sélectionner un cours</option>{(courses.data ?? []).map((course) => <option value={course.id} key={course.id}>{course.name}</option>)}</select>{form.formState.errors.classId && <span className="mt-1 block text-xs text-red-700">{form.formState.errors.classId.message}</span>}</label>
        <label className="text-sm font-medium">Coach{dataMode === 'mock' && actor?.role === 'ADMIN' ? <select className={inputClass} {...form.register('coachId')}><option value="">Sélectionner un coach</option>{mockCoaches.filter((coach) => coach.status === 'ACTIVE').map((coach) => <option key={coach.id} value={coach.id}>{mockUsers.find((user) => user.id === coach.userId)?.name ?? coach.id}</option>)}</select> : <input className={inputClass} readOnly={dataMode === 'mock' && actor?.role === 'COACH'} placeholder="Identifiant coach" {...form.register('coachId')} />}{form.formState.errors.coachId && <span className="mt-1 block text-xs text-red-700">{form.formState.errors.coachId.message}</span>}{actor?.role === 'COACH' && dataMode === 'mock' && <span className="mt-1 block text-xs text-slate-500">Coach assigné à votre compte.</span>}{dataMode === 'api' && <span className="mt-1 block text-xs text-slate-500">{actor?.role === 'COACH' ? 'Identifiant coach associé au compte (vérifié par le Backend).' : 'Saisissez l’identifiant opaque fourni par le Backend.'}</span>}</label>
        <label className="text-sm font-medium">Club / locationId<input className={inputClass} readOnly={dataMode === 'mock'} {...form.register('locationId')} />{form.formState.errors.locationId && <span className="mt-1 block text-xs text-red-700">{form.formState.errors.locationId.message}</span>}{dataMode === 'api' && <span className="mt-1 block text-xs text-slate-500">Saisissez l’identifiant de club accepté par le Backend.</span>}</label>
        <label className="text-sm font-medium">Salle<input className={inputClass} maxLength={100} {...form.register('room')} />{form.formState.errors.room && <span className="mt-1 block text-xs text-red-700">{form.formState.errors.room.message}</span>}</label>
        <label className="text-sm font-medium">Début<input className={inputClass} type="datetime-local" {...form.register('startsAt')} />{form.formState.errors.startsAt && <span className="mt-1 block text-xs text-red-700">{form.formState.errors.startsAt.message}</span>}</label>
        <label className="text-sm font-medium">Fin<input className={inputClass} type="datetime-local" {...form.register('endsAt')} />{form.formState.errors.endsAt && <span className="mt-1 block text-xs text-red-700">{form.formState.errors.endsAt.message}</span>}</label>
        <label className="text-sm font-medium">Capacité<input className={inputClass} type="number" min="1" {...form.register('capacity')} />{form.formState.errors.capacity && <span className="mt-1 block text-xs text-red-700">{form.formState.errors.capacity.message}</span>}</label>
        <div className="flex items-end"><button disabled={busy || courses.isPending} className="w-full rounded-xl bg-gym-red px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{busy ? 'Enregistrement…' : editingId ? 'Enregistrer les changements' : 'Créer la séance'}</button></div>
      </form>
    </section>
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm" aria-label="Séances de la semaine">
      {sessions.isPending ? <p role="status" className="p-6 text-sm text-slate-500">Chargement des séances…</p>
        : loadError ? <div role="alert" className="p-6"><p className="font-semibold text-red-700">Impossible de charger les séances.</p><p className="mt-1 text-sm text-slate-600">{apiErrorMessage(loadError, 'Une erreur est survenue.')}</p><button className="mt-3 text-sm font-semibold text-gym-red" onClick={() => void sessions.refetch()}>Réessayer</button></div>
          : !visibleSessions.length ? <p className="p-8 text-center text-sm text-slate-500">Aucune séance cette semaine. Changez la date ou créez une séance.</p>
            : <div className="overflow-x-auto"><table className="w-full min-w-[920px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3">Séance</th><th className="px-4 py-3">Coach / salle</th><th className="px-4 py-3">Horaire</th><th className="px-4 py-3">Places</th><th className="px-4 py-3">État</th><th className="px-4 py-3">Actions</th></tr></thead><tbody className="divide-y divide-slate-100">{visibleSessions.map((session) => <tr key={session.id}><td className="px-4 py-4"><p className="font-semibold">{session.courseTitle ?? courses.data?.find((course) => course.id === session.classId)?.name ?? 'Cours indisponible'}</p><p className="mt-1 text-xs text-slate-500">{session.id}</p></td><td className="px-4 py-4">{session.coachName ?? session.coachId}<p className="text-xs text-slate-500">{session.room || 'Salle non précisée'}</p></td><td className="px-4 py-4">{new Intl.DateTimeFormat('fr-MA', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(session.startsAt))}<p className="text-xs text-slate-500">→ {new Intl.DateTimeFormat('fr-MA', { timeStyle: 'short' }).format(new Date(session.endsAt))}</p></td><td className="px-4 py-4">{session.bookedSeats ?? 0} réservée(s) · {session.availableSeats ?? Math.max(0, session.capacity - (session.bookedSeats ?? 0))} dispo.</td><td className="px-4 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${session.status === 'SCHEDULED' ? 'bg-emerald-50 text-emerald-700' : session.status === 'CANCELLED' ? 'bg-red-50 text-red-700' : 'bg-slate-100 text-slate-600'}`}>{session.status}</span></td><td className="px-4 py-4"><div className="flex gap-2"><button disabled={session.status !== 'SCHEDULED'} onClick={() => startEdit(session)} className="rounded-lg border px-3 py-1.5 text-xs font-semibold disabled:opacity-40">Modifier</button><button disabled={session.status !== 'SCHEDULED'} onClick={() => setCancelId(session.id)} className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 disabled:opacity-40">Annuler séance</button></div></td></tr>)}</tbody></table></div>}
    </section>
    {cancelId && <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"><section role="alertdialog" aria-modal="true" aria-labelledby="cancel-session-title" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"><h2 id="cancel-session-title" className="text-lg font-bold">Annuler cette séance ?</h2><p className="mt-2 text-sm text-slate-600">Les réservations actives seront marquées annulées et conservées dans l’historique. Les enregistrements ne seront pas supprimés.</p>{cancel.error && <p role="alert" className="mt-3 text-sm text-red-700">{apiErrorMessage(cancel.error, 'L’annulation a échoué.')}</p>}<div className="mt-5 flex justify-end gap-2"><button onClick={() => { setCancelId(null); cancel.reset(); }} className="rounded-lg border px-4 py-2 text-sm">Retour</button><button disabled={cancel.isPending} onClick={() => cancel.mutate(cancelId)} className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{cancel.isPending ? 'Annulation…' : 'Confirmer l’annulation'}</button></div></section></div>}
  </div>;
}
