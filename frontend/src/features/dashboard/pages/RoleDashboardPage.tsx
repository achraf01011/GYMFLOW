import { Link } from 'react-router-dom';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useAuth } from '@/contexts/useAuth';
import { useDashboardStats } from '../hooks/useDashboardStats';
import { useDomainRecords } from '@/features/shared/hooks/useDomainRecords';
import { RevealOnScroll } from '@/features/auth/components/MotionKit';

const links = {
  ADMIN: [['Membres','/admin/members'],['Coachs','/admin/coaches'],['Abonnements','/admin/subscriptions'],['Offres','/admin/plans'],['Cours','/admin/classes'],['Planning','/admin/schedule'],['Réservations','/admin/reservations'],['Paiements','/admin/payments'],['Progrès','/admin/progress'],['Accès','/admin/access'],['Rapports','/admin/reports'],['Paramètres','/admin/settings']],
  COACH: [['Mon planning','/coach/schedule'],['Mes cours','/coach/classes'],['Mes membres','/coach/members'],['Suivi des progrès','/coach/progress']],
  ADHERENT: [['Mon abonnement','/adherent/subscription'],['Cours et horaires','/adherent/classes'],['Mes réservations','/adherent/reservations'],['Mes progrès','/adherent/progress'],['Mon profil','/adherent/profile']],
} as const;
const mad = (value: number) => new Intl.NumberFormat('fr-MA',{style:'currency',currency:'MAD',maximumFractionDigits:0}).format(value);

export function RoleDashboardPage() {
  const { state } = useAuth();
  const role = state.status === 'authenticated' ? state.user.role : 'ADMIN';
  const name = state.status === 'authenticated' ? (state.user.name ?? state.user.email) : 'Équipe GYMFLOW';
  const stats = useDashboardStats();
  const sessions = useDomainRecords('sessions').data ?? [];
  const reservations = useDomainRecords('reservations').data ?? [];
  const subscriptions = useDomainRecords('subscriptions').data ?? [];
  const plans = useDomainRecords('plans').data ?? [];
  const progressRecords = useDomainRecords('progressRecords').data ?? [];
  const linkedMember = state.status === 'authenticated' && state.user.role === 'ADHERENT' ? state.user.linkedEntityId : undefined;
  const linkedCoach = state.status === 'authenticated' && state.user.role === 'COACH' ? state.user.linkedEntityId : undefined;
  const roleSessions = role === 'COACH' ? sessions.filter((session) => session.coachId === linkedCoach) : sessions;
  const payments = useDomainRecords('payments').data ?? [];
  const memberReservations = reservations.filter((reservation) => reservation.memberId === linkedMember && ['BOOKED','WAITLISTED'].includes(reservation.status));
  const memberSessionIds = new Set(memberReservations.map((reservation) => reservation.sessionId));
  const upcoming = roleSessions.filter((s) => s.status === 'SCHEDULED' && new Date(s.startsAt) > new Date() && (role !== 'ADHERENT' || memberSessionIds.has(s.id))).slice(0, 4);
  const coachSessionIds = new Set(roleSessions.map((session) => session.id));
  const coachMemberCount = new Set(reservations.filter((reservation) => coachSessionIds.has(reservation.sessionId) && ['BOOKED','CHECKED_IN'].includes(reservation.status)).map((reservation) => reservation.memberId)).size;
  const today = new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Casablanca',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const memberSubscription = subscriptions.filter((item)=>item.memberId===linkedMember&&item.status==='ACTIVE'&&item.endDate>=today).sort((a,b)=>b.endDate.localeCompare(a.endDate))[0];
  const memberPlan = plans.find((plan)=>plan.id===memberSubscription?.planId);
  const ownProgress = progressRecords.filter((item)=>item.memberId===linkedMember).sort((a,b)=>a.recordedAt.localeCompare(b.recordedAt));
  const kpis = role === 'ADMIN' ? [['Membres',String(stats.data?.totalMembers ?? '—')],['Abonnements actifs',String(stats.data?.activeSubscriptions ?? '—')],['Revenu du mois',mad(stats.data?.monthlyRevenue ?? 0)],['Présences aujourd’hui',String(stats.data?.attendance?.todayCheckIns ?? '—')]] : role === 'COACH' ? [['Séances à venir',String(upcoming.length)],['Membres suivis',String(coachMemberCount)],['Cours au planning',String(roleSessions.length)],['Présences du mois',String(stats.data?.attendance?.monthToDateCheckIns ?? '—')]] : [['Abonnement',memberPlan?.name??'Aucun abonnement actif'],['Échéance',memberSubscription?.endDate??'—'],['Réservations à venir',String(memberReservations.length)],['Dernier poids',ownProgress.length?`${ownProgress.at(-1)?.weightKg} kg`:'—']];
  return <RevealOnScroll className="space-y-7"><header className="relative isolate overflow-hidden rounded-[28px] bg-[#151515] p-6 text-white shadow-xl md:p-9"><img src="https://images.pexels.com/photos/4943899/pexels-photo-4943899.jpeg?auto=compress&cs=tinysrgb&w=1500" alt="Entraînement dans un club de fitness" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-40"/><div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/90 via-black/70 to-black/20"/><p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#ff737c]">Tableau de bord · {role}</p><h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Bonjour, {name.split(' ')[0]} 👋</h1><p className="mt-2 max-w-2xl text-sm text-white/65">Voici les informations utiles pour votre espace GYMFLOW aujourd’hui.</p></header>
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{kpis.map(([label,value],index)=><article key={label} className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_10px_28px_-22px_rgba(15,23,42,.4)] transition duration-200 hover:-translate-y-1 hover:shadow-lg"><span className={`absolute inset-x-0 top-0 h-1 ${index===0?'bg-[#E63946]':index===1?'bg-[#171717]':index===2?'bg-[#D99B29]':'bg-[#32866B]'}`}/><p className="text-sm font-medium text-slate-500">{label}</p><p className="mt-3 text-2xl font-black tracking-tight text-gym-black">{value}</p><p className="mt-3 text-[11px] text-slate-400">Mis à jour depuis les données du club</p></article>)}</section>
    <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">{role==='ADMIN'?<section className="rounded-2xl border border-slate-200 bg-white p-5"><div className="mb-4"><h2 className="font-bold text-gym-black">Revenus et croissance</h2><p className="text-sm text-slate-500">Calculés à partir des données Mock</p></div><div className="h-64">{stats.data?.monthlyRevenueChart?.length ? <ResponsiveContainer width="100%" height="100%"><LineChart data={stats.data.monthlyRevenueChart}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="label"/><YAxis/><Tooltip formatter={(v) => mad(Number(v))}/><Line type="monotone" dataKey="amount" name="Revenu" stroke="#E63946" strokeWidth={3}/></LineChart></ResponsiveContainer> : <p className="grid h-full place-items-center text-sm text-slate-500">Les données de graphique ne sont pas disponibles.</p>}</div></section>:<section className="rounded-2xl border border-slate-200 bg-white p-5"><h2 className="font-bold">{role==='COACH'?'Membres de vos séances':'Ma progression récente'}</h2>{role==='ADHERENT'?<div className="mt-5 flex items-center gap-4"><span className="grid h-16 w-16 place-items-center rounded-2xl bg-red-50 text-xl font-bold text-gym-red">{ownProgress.length?`${ownProgress.at(-1)?.weightKg}`:'—'}</span><p className="text-sm text-slate-500">kg · dernière mesure<br/>{ownProgress.at(-1)?new Intl.DateTimeFormat('fr-MA',{dateStyle:'medium'}).format(new Date(ownProgress.at(-1)!.recordedAt)):'Aucune mesure'}</p></div>:<p className="mt-5 text-3xl font-bold">{coachMemberCount}<span className="ml-2 text-sm font-normal text-slate-500">membres avec réservation active</span></p>}</section>}
      <section className="rounded-2xl border border-slate-200 bg-white p-5"><h2 className="font-bold text-gym-black">{role==='ADHERENT'?'Mes prochaines réservations':'Séances à venir'}</h2><div className="mt-4 space-y-3">{upcoming.map((s)=><article key={s.id} className="rounded-xl bg-slate-50 p-3"><p className="font-semibold text-gym-black">{s.room} · {s.capacity} places</p><p className="mt-1 text-sm text-slate-500">{new Intl.DateTimeFormat('fr-MA',{dateStyle:'medium',timeStyle:'short'}).format(new Date(s.startsAt))}</p></article>)}{!upcoming.length&&<p className="py-6 text-sm text-slate-500">Aucune réservation à venir.</p>}</div></section></div>
    {role==='ADMIN'&&<section className="rounded-2xl border border-slate-200 bg-white p-5"><h2 className="font-bold">Paiements récents</h2><div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{payments.slice(-4).reverse().map(p=><div key={p.id} className="rounded-xl bg-slate-50 p-3"><p className="font-semibold">{mad(p.amount)}</p><p className="text-xs text-slate-500">{p.status} · {p.method}</p></div>)}</div></section>}
    <section><h2 className="mb-3 font-bold text-gym-black">Accès rapides</h2><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{links[role].map(([label,to])=><Link key={to} to={to} className="rounded-xl border border-slate-200 bg-white p-4 text-sm font-semibold text-gym-black transition hover:border-gym-red hover:text-gym-red">{label} <span aria-hidden="true">→</span></Link>)}</div></section>
  </RevealOnScroll>;
}
