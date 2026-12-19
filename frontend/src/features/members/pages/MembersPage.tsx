import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMembers } from '../hooks/useMembers';
import type { MemberFilters, MemberStatus } from '../types/member';
import { MemberStatusBadge } from '../components/MemberStatusBadge';
import { RevealOnScroll } from '@/features/auth/components/MotionKit';
import { apiErrorMessage } from '@/features/shared/utils/apiErrorMessage';

const pageSize = 8;

function displayName(firstName: string, lastName: string) {
  return `${firstName} ${lastName}`.trim();
}

export function MembersPage() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<MemberStatus | ''>('');
  const [page, setPage] = useState(1);
  const filters: MemberFilters = { page, pageSize, search, status: status || undefined };
  const membersQuery = useMembers(filters);
  const totalPages = Math.max(1, Math.ceil((membersQuery.data?.total ?? 0) / pageSize));

  return (
    <RevealOnScroll className="space-y-6">
      <header className="relative isolate overflow-hidden rounded-[26px] bg-[#151515] px-6 py-7 text-white shadow-lg sm:px-8 sm:py-9">
        <img src="https://images.pexels.com/photos/13621287/pexels-photo-13621287.jpeg?auto=compress&cs=tinysrgb&w=1400" alt="Séance d'entraînement accompagnée" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-35" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/90 via-black/70 to-black/20" />
        <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#ff737c]">GYMFLOW · Relation membres</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Membres</h1>
          <p className="mt-2 max-w-xl text-sm text-white/65">Retrouvez les dossiers, suivez les statuts et accompagnez la communauté de votre club.</p>
        </div>
        <Link
          className="rounded-xl bg-[#E63946] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-red-950/30 transition hover:-translate-y-0.5 hover:bg-[#C62828]"
          to="/admin/members/new"
        >
          + Ajouter un membre
        </Link>
        </div>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          ['Membres affichés', membersQuery.data?.total ?? '—', 'Dans votre répertoire'],
          ['Page en cours', `${page} / ${totalPages}`, 'Navigation du répertoire'],
          ['Filtre actif', status || 'Tous les statuts', search ? `Recherche : ${search}` : 'Vue complète'],
        ].map(([label, value, hint]) => <article key={label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_8px_24px_-20px_rgba(0,0,0,.4)]"><p className="text-xs font-semibold text-slate-500">{label}</p><p className="mt-2 text-xl font-black text-[#171717]">{value}</p><p className="mt-1 text-[11px] text-slate-400">{hint}</p></article>)}
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5" aria-label="Filtres des membres">
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px]">
          <label className="sr-only" htmlFor="member-search">Rechercher un membre</label>
          <input
            className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none focus:border-gym-red focus:ring-2 focus:ring-gym-red/20"
            id="member-search"
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Nom ou e-mail"
            type="search"
            value={search}
          />
          <label className="sr-only" htmlFor="member-status">Filtrer par statut</label>
          <select
            className="rounded-lg border border-border bg-white px-3 py-2.5 text-sm outline-none focus:border-gym-red focus:ring-2 focus:ring-gym-red/20"
            id="member-status"
            onChange={(event) => {
              setStatus(event.target.value as MemberStatus | '');
              setPage(1);
            }}
            value={status}
          >
            <option value="">Tous les statuts</option>
            <option value="ACTIVE">Actifs</option>
            <option value="LEAD">Prospects</option>
            <option value="INACTIVE">Inactifs</option>
          </select>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm" aria-label="Liste des membres">
        {membersQuery.isPending ? (
          <p className="p-6 text-sm text-gym-secondary" role="status">Chargement des membres…</p>
        ) : membersQuery.isError ? (
          <div className="p-6" role="alert">
            <p className="font-medium text-red-700">Impossible de charger les membres.</p>
            <p className="mt-1 text-sm text-gym-secondary">{apiErrorMessage(membersQuery.error, 'Le chargement a échoué.')}</p>
            <button className="mt-4 text-sm font-semibold text-gym-red" onClick={() => void membersQuery.refetch()}>
              Réessayer
            </button>
          </div>
        ) : membersQuery.data.items.length === 0 ? (
          <div className="p-10 text-center">
            <h2 className="font-semibold text-gym-black">Aucun membre trouvé</h2>
            <p className="mt-1 text-sm text-gym-secondary">Modifiez la recherche ou ajoutez un membre.</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Membre</th>
                    <th className="px-5 py-3 font-medium">Téléphone</th>
                    <th className="px-5 py-3 font-medium">Club</th>
                    <th className="px-5 py-3 font-medium">Naissance</th>
                    <th className="px-5 py-3 font-medium">Statut</th>
                    <th className="px-5 py-3 font-medium">Inscription</th>
                    <th className="px-5 py-3"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {membersQuery.data.items.map((member) => (
                    <tr className="transition hover:bg-red-50/30" key={member.id}>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#171717] text-xs font-bold text-white">{member.firstName[0]}{member.lastName[0]}</span><div><Link className="font-semibold text-gym-black hover:text-gym-red" to={`/admin/members/${encodeURIComponent(member.id)}`}>
                          {displayName(member.firstName, member.lastName)}
                        </Link>
                        <p className="mt-0.5 text-xs text-gym-secondary">{member.email}</p>
                        </div></div>
                      </td>
                      <td className="px-5 py-4 text-gym-secondary">{member.phone}</td>
                      <td className="px-5 py-4 text-gym-secondary">{member.locationId}</td>
                      <td className="px-5 py-4 text-gym-secondary">{member.birthDate ? new Intl.DateTimeFormat('fr-MA', { dateStyle: 'medium' }).format(new Date(`${member.birthDate}T00:00:00`)) : '—'}</td>
                      <td className="px-5 py-4"><MemberStatusBadge status={member.status} /></td>
                      <td className="px-5 py-4 text-gym-secondary">
                        {new Intl.DateTimeFormat('fr-MA', { dateStyle: 'medium' }).format(new Date(member.createdAt))}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link className="font-medium text-gym-red hover:underline" to={`/admin/members/${encodeURIComponent(member.id)}`}>
                          Détails
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-3 text-sm">
              <p className="text-gym-secondary">
                {membersQuery.data.total} membre{membersQuery.data.total === 1 ? '' : 's'} · Page {page} sur {totalPages}
              </p>
              <div className="flex gap-2">
                <button
                  className="rounded-lg border border-border px-3 py-1.5 text-gym-black disabled:opacity-40"
                  disabled={page <= 1 || membersQuery.isFetching}
                  onClick={() => setPage((current) => current - 1)}
                >
                  Précédent
                </button>
                <button
                  className="rounded-lg border border-border px-3 py-1.5 text-gym-black disabled:opacity-40"
                  disabled={page >= totalPages || membersQuery.isFetching}
                  onClick={() => setPage((current) => current + 1)}
                >
                  Suivant
                </button>
              </div>
            </footer>
          </>
        )}
      </section>
    </RevealOnScroll>
  );
}
