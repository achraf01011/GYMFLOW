import { useMemo, useState } from 'react';
import { useCreateDomainRecord, useDomainRecords, useUpdateDomainRecord } from '../hooks/useDomainRecords';
import type { DomainCollection } from '../services/domainService';
import { useAuth } from '@/contexts/useAuth';
import { toast } from 'sonner';
import { RevealOnScroll, TiltCard } from '@/features/auth/components/MotionKit';

const titles: Record<DomainCollection, string> = {
  users: 'Comptes', members: 'Membres', coaches: 'Coachs', plans: 'Offres d’abonnement', subscriptions: 'Abonnements', payments: 'Paiements', classes: 'Cours collectifs', sessions: 'Planning des séances', reservations: 'Réservations', progressRecords: 'Suivi des progrès', accessLogs: 'Contrôle d’accès',
};
const labels: Record<string, string> = { id: 'Référence', name: 'Nom', email: 'E-mail', status: 'Statut', role: 'Rôle', price: 'Prix', amount: 'Montant', category: 'Catégorie', startsAt: 'Début', endsAt: 'Fin', startDate: 'Début', endDate: 'Échéance', method: 'Mode', recordedAt: 'Date', weightKg: 'Poids (kg)', waistCm: 'Tour de taille (cm)', bodyFatPercent: 'Masse grasse (%)', capacity: 'Capacité', room: 'Salle', active: 'Actif', durationDays: 'Durée (jours)' };
const money = new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'MAD', maximumFractionDigits: 0 });
const EMPTY_ROWS: never[] = [];
const collectionPhotos: Partial<Record<DomainCollection, { id: string; alt: string }>> = {
  coaches: { id: '37963563', alt: 'Coaching personnalisé en salle' }, classes: { id: '13621287', alt: 'Séance de musculation accompagnée' }, sessions: { id: '4943899', alt: 'Entraînement fitness en salle' }, reservations: { id: '13621287', alt: 'Membres en entraînement' }, plans: { id: '4943899', alt: 'Entraînement sur équipement sportif' }, subscriptions: { id: '13621287', alt: 'Séance de fitness en salle' }, progressRecords: { id: '37963563', alt: 'Coaching et progression sportive' },
};
function display(key: string, value: unknown) {
  if (value == null) return '—';
  if (key === 'price' || key === 'amount') return money.format(Number(value));
  if (typeof value === 'boolean') return value ? 'Oui' : 'Non';
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)) return new Intl.DateTimeFormat('fr-MA', { dateStyle: 'medium', timeStyle: value.includes('T') ? 'short' : undefined }).format(new Date(value));
  return String(value).replace(/_/g, ' ').toLowerCase();
}
function getStatus(row: unknown): string {
  const value = row as { status?: string; active?: boolean };
  return value.status ?? (value.active === true ? 'ACTIVE' : value.active === false ? 'INACTIVE' : '');
}

export function DomainPage({ collection, description }: { collection: DomainCollection; description?: string }) {
  const { data = [], isLoading, isError } = useDomainRecords(collection);
  const update = useUpdateDomainRecord(collection);
  const create = useCreateDomainRecord('reservations');
  const auth = useAuth();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const [confirmRecord, setConfirmRecord] = useState<Record<string, unknown> | null>(null);
  const statusValues = useMemo(() => [...new Set(data.map(getStatus).filter(Boolean))].sort(), [data]);
  const filtered = useMemo(() => data.filter((row) => JSON.stringify(row).toLowerCase().includes(search.toLowerCase()) && (statusFilter === 'ALL' || getStatus(row) === statusFilter)), [data, search, statusFilter]);
  const pageSize = 10;
  const memberId = auth.state.status === 'authenticated' && auth.state.user.role === 'ADHERENT' ? auth.state.user.linkedEntityId : undefined;
  const coachId = auth.state.status === 'authenticated' && auth.state.user.role === 'COACH' ? auth.state.user.linkedEntityId : undefined;
  const ownReservations = useDomainRecords('reservations').data ?? EMPTY_ROWS;
  const allSessions = useDomainRecords('sessions').data ?? EMPTY_ROWS;
  const coachSessionIds = useMemo(() => new Set(allSessions.filter((session) => session.coachId === coachId).map((session) => session.id)), [allSessions, coachId]);
  const coachClassIds = useMemo(() => new Set(allSessions.filter((session) => session.coachId === coachId).map((session) => session.classId)), [allSessions, coachId]);
  const coachMemberIds = useMemo(() => new Set(ownReservations.filter((reservation) => coachSessionIds.has(reservation.sessionId)).map((reservation) => reservation.memberId)), [ownReservations, coachSessionIds]);
  const ownScope = useMemo(() => {
    if (coachId) {
      if (collection === 'sessions') return filtered.filter((row) => (row as { coachId?: string }).coachId === coachId);
      if (collection === 'classes') return filtered.filter((row) => coachClassIds.has((row as { id: string }).id));
      if (collection === 'reservations') return filtered.filter((row) => coachSessionIds.has((row as { sessionId: string }).sessionId));
      if (collection === 'progressRecords') return filtered.filter((row) => coachMemberIds.has((row as { memberId: string }).memberId));
      return filtered;
    }
    if (!memberId || auth.state.status !== 'authenticated' || auth.state.user.role !== 'ADHERENT') return filtered;
    if (collection === 'reservations') return filtered.filter((row) => (row as { memberId?: string }).memberId === memberId);
    if (collection === 'subscriptions') return filtered.filter((row) => (row as { memberId?: string }).memberId === memberId);
    if (collection === 'progressRecords') return filtered.filter((row) => (row as { memberId?: string }).memberId === memberId);
    if (collection === 'users') return filtered.filter((row) => (row as { linkedEntityId?: string }).linkedEntityId === memberId);
    return filtered;
  }, [auth.state, collection, coachClassIds, coachId, coachMemberIds, coachSessionIds, filtered, memberId]);
  const visible = ownScope.slice((page - 1) * pageSize, page * pageSize);
  const keys = data.length ? Object.keys(data[0]).filter((key) => !['id', 'features', 'specialties', 'description', 'reference', 'locationId', 'userId', 'memberId', 'planId', 'subscriptionId', 'classId', 'coachId', 'sessionId'].includes(key)).slice(0, 5) : [];
  const actionable = ['subscriptions', 'plans', 'coaches', 'classes', 'sessions', 'reservations'].includes(collection);
  const featurePhoto = collectionPhotos[collection];
  const eligibleSessions = allSessions.filter((session) => session.status === 'SCHEDULED' && new Date(session.startsAt) > new Date());
  const canBook = collection === 'reservations' && Boolean(memberId && auth.state.status === 'authenticated' && auth.state.user.role === 'ADHERENT');
  async function bookFirstAvailable() {
    if (!memberId) return;
    const session = eligibleSessions.find((candidate) => {
      const existing = ownReservations.find((reservation) => reservation.sessionId === candidate.id && reservation.memberId === memberId && ['BOOKED','WAITLISTED','CHECKED_IN'].includes(reservation.status));
      const occupancy = ownReservations.filter((reservation) => reservation.sessionId === candidate.id && ['BOOKED','CHECKED_IN'].includes(reservation.status)).length;
      return !existing && occupancy < candidate.capacity;
    });
    if (!session) { toast.error('Aucune séance à venir ne dispose de place.'); return; }
    try {
      await create.mutateAsync({ memberId, sessionId: session.id, status: 'BOOKED', createdAt: new Date().toISOString() });
      toast.success('Réservation confirmée.');
    } catch (error) { toast.error(error instanceof Error ? error.message : 'La réservation a échoué.'); }
  }
  const toggle = (row: Record<string, unknown>) => {
    const isAdmin = auth.state.status === 'authenticated' && auth.state.user.role === 'ADMIN';
    const isOwnReservation = auth.state.status === 'authenticated' && auth.state.user.role === 'ADHERENT' && row.memberId === auth.state.user.linkedEntityId;
    if (!isAdmin && !(collection === 'reservations' && isOwnReservation)) return;
    if (collection === 'reservations' && ['BOOKED', 'WAITLISTED'].includes(String(row.status))) update.mutate({ id: String(row.id), patch: { status: 'CANCELLED' } });
    else if (collection === 'subscriptions' && row.status === 'ACTIVE') update.mutate({ id: String(row.id), patch: { status: 'CANCELLED' } });
    else if (typeof row.active === 'boolean') update.mutate({ id: String(row.id), patch: { active: !row.active } });
    else if (row.status === 'ACTIVE' && isAdmin) update.mutate({ id: String(row.id), patch: { status: 'INACTIVE' } });
    else if (row.status === 'SCHEDULED' && isAdmin) update.mutate({ id: String(row.id), patch: { status: 'CANCELLED' } });
  };
  return <RevealOnScroll className="space-y-6">
    <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-gym-red">GYMFLOW · Gestion</p><h1 className="mt-2 text-3xl font-bold text-gym-black">{titles[collection]}</h1><p className="mt-2 text-sm text-slate-500">{description ?? `${ownScope.length} enregistrements · données de démonstration connectées aux services Mock`}</p></div><div className="rounded-xl bg-white px-4 py-3 text-sm shadow-sm"><span className="text-slate-500">Total </span><b>{ownScope.length}</b></div></div>
    {featurePhoto&&<TiltCard><div className="group relative h-32 overflow-hidden rounded-2xl bg-[#171717] shadow-sm sm:h-40"><img src={`https://images.pexels.com/photos/${featurePhoto.id}/pexels-photo-${featurePhoto.id}.jpeg?auto=compress&cs=tinysrgb&w=1400`} loading="lazy" alt={featurePhoto.alt} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.025]"/><div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/35 to-transparent"/><p className="absolute bottom-5 left-5 max-w-lg text-sm font-semibold text-white sm:left-7 sm:text-base">{featurePhoto.alt} <span className="ml-2 text-xs font-normal text-white/60">· GYMFLOW club operations</span></p></div></TiltCard>}
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:p-6"><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><input aria-label="Rechercher" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder={`Rechercher dans ${titles[collection].toLowerCase()}…`} className="w-full rounded-xl border border-slate-200 px-4 py-2.5 outline-none focus:border-gym-red md:max-w-sm"/>{statusValues.length>0&&<select aria-label="Filtrer par statut" value={statusFilter} onChange={(event)=>{setStatusFilter(event.target.value);setPage(1);}} className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm"><option value="ALL">Tous les statuts</option>{statusValues.map(value=><option key={value} value={value}>{value.replace(/_/g,' ')}</option>)}</select>}{canBook&&<button disabled={!eligibleSessions.length||create.isPending} onClick={()=>void bookFirstAvailable()} className="rounded-xl bg-gym-red px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{create.isPending?'Réservation…':'Réserver la prochaine séance'}</button>}<span className="text-xs text-slate-500">Page {page} / {Math.max(1, Math.ceil(ownScope.length / pageSize))}</span></div>
    {isLoading ? <p className="py-10 text-center text-slate-500">Chargement…</p> : isError ? <p role="alert" className="py-10 text-center text-red-700">Impossible de charger ces données.</p> : !visible.length ? <p className="py-10 text-center text-slate-500">Aucun résultat pour cette recherche.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left text-sm"><thead><tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500"><th className="px-3 py-3">Référence</th>{keys.map((key) => <th key={key} className="px-3 py-3">{labels[key] ?? key}</th>)}{actionable && <th className="px-3 py-3">Action</th>}</tr></thead><tbody>{visible.map((row) => { const item = row as unknown as Record<string, unknown>; const isAdmin = auth.state.status === 'authenticated' && auth.state.user.role === 'ADMIN'; const isOwnReservation = auth.state.status === 'authenticated' && auth.state.user.role === 'ADHERENT' && item.memberId === auth.state.user.linkedEntityId; const allowedAction = isAdmin || (collection === 'reservations' && isOwnReservation); const actionableStatus = collection === 'reservations' ? ['BOOKED','WAITLISTED'].includes(String(item.status)) : collection === 'subscriptions' ? item.status === 'ACTIVE' : collection === 'sessions' ? item.status === 'SCHEDULED' : collection === 'plans' ? typeof item.active === 'boolean' : ['ACTIVE','INACTIVE'].includes(String(item.status)); return <tr key={String(item.id)} className="border-b border-slate-100 last:border-0 hover:bg-slate-50"><td className="px-3 py-4 font-medium text-gym-black">{String(item.id)}</td>{keys.map((key) => <td key={key} className="px-3 py-4 text-slate-600"><span className={key === 'status' ? 'rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold' : ''}>{display(key, item[key])}</span></td>)}{actionable && <td className="px-3 py-4"><button disabled={!allowedAction||!actionableStatus||update.isPending} onClick={() => setConfirmRecord(item)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-gym-red disabled:opacity-40">{collection === 'reservations' || collection === 'subscriptions' || collection === 'sessions' ? 'Annuler' : 'Modifier le statut'}</button></td>}</tr>; })}</tbody></table></div>}
    <div className="flex justify-end gap-2"><button disabled={page <= 1} onClick={() => setPage((n) => n - 1)} className="rounded-lg border px-3 py-2 text-sm disabled:opacity-40">Précédent</button><button disabled={page * pageSize >= ownScope.length} onClick={() => setPage((n) => n + 1)} className="rounded-lg border px-3 py-2 text-sm disabled:opacity-40">Suivant</button></div></div>
    {confirmRecord&&<div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"><section role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"><h2 id="confirm-title" className="text-lg font-bold">Confirmer l’action</h2><p className="mt-2 text-sm text-slate-600">Confirmer la modification de l’enregistrement {String(confirmRecord.id)} ?</p><div className="mt-5 flex justify-end gap-2"><button onClick={()=>setConfirmRecord(null)} className="rounded-lg border px-4 py-2 text-sm">Retour</button><button onClick={()=>{toggle(confirmRecord);setConfirmRecord(null);}} className="rounded-lg bg-gym-red px-4 py-2 text-sm font-semibold text-white">Confirmer</button></div></section></div>}
  </RevealOnScroll>;
}
