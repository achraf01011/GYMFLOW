import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/useAuth';
import { apiDashboardService } from '../services/apiDashboardService';
import { apiErrorMessage } from '@/features/shared/utils/apiErrorMessage';
import { CalendarDays, Users, CreditCard, Award, Activity, TrendingUp, ShieldCheck } from 'lucide-react';

export function RoleDashboardPage() {
  const { state } = useAuth();
  const userName = state.status === 'authenticated' ? (state.user.name ?? state.user.email?.split('@')[0] ?? 'Administrateur') : 'Administrateur';

  const { data, isPending, isError, error } = useQuery({
    queryKey: ['dashboard', 'stats'],
    queryFn: () => apiDashboardService.getStats(),
    enabled: state.status === 'authenticated',
  });

  if (isPending) {
    return (
      <main className="space-y-6 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-[#171717]">Tableau de bord</h1>
            <p className="mt-1 text-sm text-slate-500">Chargement des indicateurs agrégés…</p>
          </div>
        </div>
      </main>
    );
  }

  if (isError) {
    return (
      <main className="space-y-6 p-6">
        <h1 className="text-3xl font-black tracking-tight text-[#171717]">Tableau de bord</h1>
        <div role="alert" className="rounded-2xl border border-red-200 bg-white p-6 shadow-sm">
          <p className="font-semibold text-[#C62828]">Impossible de charger le tableau de bord.</p>
          <p className="mt-1 text-sm text-slate-600">{apiErrorMessage(error, 'Une erreur est survenue.')}</p>
        </div>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="space-y-6 p-6">
        <h1 className="text-3xl font-black tracking-tight text-[#171717]">Tableau de bord</h1>
        <p className="text-sm text-slate-500">Aucune donnée disponible.</p>
      </main>
    );
  }

  const totalMembers = data.totalMembers;
  const activeMembers = data.activeMembers ?? 0;
  const activeSubscriptions = data.activeSubscriptions;
  const monthlyRevenue = data.monthlyRevenue;
  const currency = data.currency ?? 'MAD';
  const todayCheckIns = data.attendance?.todayCheckIns ?? 0;
  const upcomingSessions = data.upcomingClasses ?? 0;
  const totalReservations = data.reservations?.total ?? 0;

  return (
    <main className="space-y-8">
      {/* Header Banner */}
      <header className="relative isolate overflow-hidden rounded-[26px] bg-[#151515] px-6 py-8 text-white shadow-xl sm:px-8 sm:py-10">
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/95 via-black/85 to-[#9F1D26]/40" />
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-block h-2 w-2 rounded-full bg-[#E63946]" />
              <p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#ff737c]">GYMFLOW · ESPACE ADMIN</p>
            </div>
            <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Bonjour, {userName}</h1>
            <p className="mt-2 max-w-xl text-sm text-white/70">Voici la vue d'ensemble actualisée des performances et de l'activité de votre club.</p>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-md">
            <CalendarDays className="h-5 w-5 text-[#E63946]" />
            <span className="text-sm font-bold text-white">
              {new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </span>
          </div>
        </div>
      </header>

      {/* KPI Grid */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Indicateurs clés">
        {/* Total Members */}
        <article className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-[#E63946]/40 hover:shadow-md">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Membres totaux</p>
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-red-50 text-[#E63946]">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-4 text-3xl font-black text-[#171717]">{totalMembers}</p>
          <div className="mt-2 flex items-center gap-2 text-xs font-semibold text-emerald-600">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-600" />
            {activeMembers} adhérents actifs
          </div>
        </article>

        {/* Active Subscriptions */}
        <article className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-[#E63946]/40 hover:shadow-md">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Abonnements actifs</p>
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-red-50 text-[#E63946]">
              <Award className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-4 text-3xl font-black text-[#171717]">{activeSubscriptions}</p>
          <div className="mt-2 flex items-center gap-2 text-xs font-semibold text-slate-600">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#E63946]" />
            Formules en cours
          </div>
        </article>

        {/* Monthly Revenue */}
        <article className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-[#E63946]/40 hover:shadow-md">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Revenus du mois</p>
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-red-50 text-[#E63946]">
              <CreditCard className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-4 text-3xl font-black text-[#171717]">{monthlyRevenue} <span className="text-lg font-bold text-slate-500">{currency}</span></p>
          <div className="mt-2 flex items-center gap-2 text-xs font-semibold text-emerald-600">
            <TrendingUp className="h-3.5 w-3.5" />
            Chiffre d'affaires enregistré
          </div>
        </article>

        {/* Upcoming Sessions */}
        <article className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-[#E63946]/40 hover:shadow-md">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Séances planifiées</p>
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-red-50 text-[#E63946]">
              <Activity className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-4 text-3xl font-black text-[#171717]">{upcomingSessions}</p>
          <div className="mt-2 flex items-center gap-2 text-xs font-semibold text-slate-600">
            Sessions à venir
          </div>
        </article>
      </section>

      {/* Detailed Overview Section */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Weekly Activity Summary */}
        <section className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold text-[#171717]">Activité et fréquentation</h2>
              <p className="text-xs text-slate-500">Indicateurs temps réel de l'établissement</p>
            </div>
            <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-[#E63946]">Live</span>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
              <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                <ShieldCheck className="h-4 w-4 text-[#E63946]" />
                Présences du jour
              </div>
              <p className="mt-3 text-2xl font-black text-[#171717]">{todayCheckIns}</p>
              <p className="mt-1 text-xs text-slate-500">Passages enregistrés</p>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
              <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                <Users className="h-4 w-4 text-[#E63946]" />
                Réservations totales
              </div>
              <p className="mt-3 text-2xl font-black text-[#171717]">{totalReservations}</p>
              <p className="mt-1 text-xs text-slate-500">Cours collectifs</p>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
              <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                <Award className="h-4 w-4 text-[#E63946]" />
                Membres actifs
              </div>
              <p className="mt-3 text-2xl font-black text-[#171717]">{activeMembers}</p>
              <p className="mt-1 text-xs text-slate-500">Sur {totalMembers} inscrits</p>
            </div>
          </div>

          <div className="mt-6 rounded-xl bg-[#171717] p-5 text-white flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#ff737c]">GYMFLOW OPERATIONS</p>
              <h3 className="mt-1 text-base font-bold">Système synchronisé avec PostgreSQL</h3>
              <p className="text-xs text-white/60">Toutes les données affichées proviennent directement du serveur de production.</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">En ligne</span>
            </div>
          </div>
        </section>

        {/* Quick Summary / Brand Box */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#171717]">Résumé financier</h2>
            <p className="text-xs text-slate-500">Synthèse des abonnements et paiements</p>

            <div className="mt-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <span className="text-sm font-medium text-slate-600">Revenus totaux</span>
                <span className="text-sm font-black text-[#171717]">{monthlyRevenue} {currency}</span>
              </div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <span className="text-sm font-medium text-slate-600">Abonnements actifs</span>
                <span className="text-sm font-black text-[#171717]">{activeSubscriptions}</span>
              </div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <span className="text-sm font-medium text-slate-600">Taux d'activité</span>
                <span className="text-sm font-black text-[#171717]">
                  {totalMembers > 0 ? Math.round((activeMembers / totalMembers) * 100) : 0}%
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-red-100 bg-red-50/50 p-4">
            <p className="text-xs font-bold text-[#E63946] uppercase tracking-wide">Sécurité & Rôles</p>
            <p className="mt-1 text-xs text-slate-600">Connecté en tant qu'Administrateur avec accès complet aux modules de gestion.</p>
          </div>
        </section>
      </div>
    </main>
  );
}
