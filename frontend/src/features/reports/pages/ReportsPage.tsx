import { useMemo, useState } from 'react';
import { CartesianGrid, Bar, BarChart, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useDomainRecords } from '@/features/shared/hooks/useDomainRecords';
import { useDashboardStats } from '@/features/dashboard/hooks/useDashboardStats';
import { RevealOnScroll } from '@/features/auth/components/MotionKit';

const currency = new Intl.NumberFormat('fr-MA',{style:'currency',currency:'MAD',maximumFractionDigits:0});
export function ReportsPage() {
  const stats = useDashboardStats();
  const payments = useDomainRecords('payments').data ?? [];
  const subscriptions = useDomainRecords('subscriptions').data ?? [];
  const sessions = useDomainRecords('sessions').data ?? [];
  const reservations = useDomainRecords('reservations').data ?? [];
  const [from,setFrom] = useState(''); const [to,setTo] = useState('');
  const revenue = useMemo(()=> (stats.data?.monthlyRevenueChart ?? []).filter((item)=> (!from||`${item.month}-31`>=from)&&(!to||`${item.month}-01`<=to)),[stats.data,from,to]);
  const completed = payments.filter((p)=>p.status==='PAID'&&(!from||p.paidAt?.slice(0,10)!==undefined&&p.paidAt.slice(0,10)>=from)&&(!to||p.paidAt?.slice(0,10)!==undefined&&p.paidAt.slice(0,10)<=to));
  function exportCsv(){
    const rows=[['Mois','Chiffre d’affaires (MAD)','Nouveaux membres','Membres cumulés'],...revenue.map((point)=>[point.month,String(point.amount),String(stats.data?.memberGrowthChart?.find((g)=>g.month===point.month)?.newMembers??0),String(stats.data?.memberGrowthChart?.find((g)=>g.month===point.month)?.totalMembers??0)])];
    const csv=rows.map((row)=>row.map((cell)=>`"${cell.replace(/"/g,'""')}"`).join(';')).join('\r\n');
    const url=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'})); const link=document.createElement('a'); link.href=url; link.download='gymflow-rapport.csv'; link.click(); URL.revokeObjectURL(url);
  }
  return <RevealOnScroll className="space-y-6"><header className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-gym-red">Analyse · données mock</p><h1 className="mt-2 text-3xl font-bold">Rapports</h1><p className="mt-2 text-sm text-slate-500">Revenus, croissance, abonnements et occupation des cours.</p></div><button onClick={exportCsv} className="rounded-xl bg-gym-black px-4 py-2.5 text-sm font-semibold text-white hover:bg-gym-red">Exporter CSV</button></header>
    <section className="flex flex-wrap items-end gap-3 rounded-2xl border bg-white p-4"><label className="text-xs font-semibold text-slate-500">Du<input type="date" value={from} onChange={(e)=>setFrom(e.target.value)} className="mt-1 block rounded-lg border px-3 py-2 text-sm"/></label><label className="text-xs font-semibold text-slate-500">Au<input type="date" value={to} onChange={(e)=>setTo(e.target.value)} className="mt-1 block rounded-lg border px-3 py-2 text-sm"/></label><button onClick={()=>{setFrom('');setTo('');}} className="rounded-lg border px-3 py-2 text-sm">Réinitialiser</button><span className="text-xs text-slate-500">{completed.length} paiements encaissés dans la période · valeurs MAD</span></section>
    <section className="grid gap-5 xl:grid-cols-2"><article className="rounded-2xl border bg-white p-5"><h2 className="font-bold">Chiffre d’affaires mensuel</h2><div className="mt-4 h-72"><ResponsiveContainer width="100%" height="100%"><BarChart data={revenue}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="label"/><YAxis/><Tooltip formatter={(v)=>currency.format(Number(v))}/><Bar dataKey="amount" name="Revenu" fill="#E63946" radius={[6,6,0,0]}/></BarChart></ResponsiveContainer></div></article><article className="rounded-2xl border bg-white p-5"><h2 className="font-bold">Croissance des membres</h2><div className="mt-4 h-72"><ResponsiveContainer width="100%" height="100%"><BarChart data={(stats.data?.memberGrowthChart??[]).filter((p)=>(!from||`${p.month}-31`>=from)&&(!to||`${p.month}-01`<=to))}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="label"/><YAxis/><Tooltip/><Legend/><Bar dataKey="newMembers" name="Nouveaux" fill="#111111"/><Bar dataKey="totalMembers" name="Total cumulé" fill="#E63946"/></BarChart></ResponsiveContainer></div></article></section>
    <section className="grid gap-4 sm:grid-cols-3"><article className="rounded-2xl border bg-white p-5"><p className="text-sm text-slate-500">Abonnements actifs</p><p className="mt-2 text-2xl font-bold">{stats.data?.activeSubscriptions??0}</p></article><article className="rounded-2xl border bg-white p-5"><p className="text-sm text-slate-500">Séances prévues</p><p className="mt-2 text-2xl font-bold">{sessions.filter((s)=>s.status==='SCHEDULED').length}</p></article><article className="rounded-2xl border bg-white p-5"><p className="text-sm text-slate-500">Places réservées</p><p className="mt-2 text-2xl font-bold">{reservations.filter((r)=>['BOOKED','CHECKED_IN'].includes(r.status)).length}</p><p className="mt-1 text-xs text-slate-500">sur {sessions.filter((s)=>s.status==='SCHEDULED').reduce((sum,s)=>sum+s.capacity,0)} places de capacité</p><span className="sr-only">{subscriptions.length} abonnements au total</span></article></section>
  </RevealOnScroll>;
}
