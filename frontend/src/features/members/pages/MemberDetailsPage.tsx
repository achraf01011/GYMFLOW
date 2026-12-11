import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { MemberStatusBadge } from '../components/MemberStatusBadge';
import { useArchiveMember, useMember } from '../hooks/useMembers';

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-gym-secondary">{label}</dt>
      <dd className="mt-1 text-sm text-gym-black">{value || '—'}</dd>
    </div>
  );
}

export function MemberDetailsPage() {
  const { memberId = '' } = useParams<{ memberId: string }>();
  const navigate = useNavigate();
  const memberQuery = useMember(memberId);
  const archiveMutation = useArchiveMember();
  const [confirmArchive, setConfirmArchive] = useState(false);

  if (memberQuery.isPending) {
    return <p className="text-sm text-gym-secondary" role="status">Chargement du dossier…</p>;
  }

  if (memberQuery.isError || !memberQuery.data) {
    return (
      <section role="alert" className="rounded-xl border border-border bg-white p-6">
        <h1 className="text-xl font-semibold text-gym-black">Membre introuvable</h1>
        <p className="mt-2 text-sm text-gym-secondary">{memberQuery.error?.message ?? 'Aucun dossier ne correspond à cet identifiant.'}</p>
        <Link className="mt-4 inline-block text-sm font-semibold text-gym-red" to="/admin/members">Retour à la liste</Link>
      </section>
    );
  }

  const member = memberQuery.data;
  const fullName = `${member.firstName} ${member.lastName}`.trim();

  async function handleArchive() {
    try {
      await archiveMutation.mutateAsync(memberId);
      navigate('/admin/members');
    } catch {
      // The mutation error is rendered in the details panel.
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <Link className="text-sm font-medium text-gym-red hover:underline" to="/admin/members">← Retour aux membres</Link>

      <section className="rounded-xl border border-border bg-white p-5 shadow-sm md:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm text-gym-secondary">Dossier membre</p>
            <h1 className="mt-1 text-2xl font-semibold text-gym-black">{fullName}</h1>
            <div className="mt-3"><MemberStatusBadge status={member.status} /></div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              className="rounded-lg border border-border px-4 py-2 text-sm font-semibold text-gym-black hover:bg-zinc-50"
              to={`/admin/members/${encodeURIComponent(member.id)}/edit`}
            >
              Modifier
            </Link>
            {member.status !== 'INACTIVE' && (
              <button
                className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
                onClick={() => setConfirmArchive(true)}
              >
                Archiver
              </button>
            )}
          </div>
        </div>

        <dl className="mt-8 grid gap-x-8 gap-y-6 border-t border-border pt-6 sm:grid-cols-2">
          <Detail label="E-mail" value={member.email} />
          <Detail label="Téléphone" value={member.phone} />
          <Detail label="Club" value={member.locationId} />
          <Detail label="Date de naissance" value={member.birthDate ?? ''} />
          <Detail label="Créé le" value={new Intl.DateTimeFormat('fr-MA', { dateStyle: 'medium' }).format(new Date(member.createdAt))} />
          <Detail label="Identifiant" value={member.id} />
        </dl>

        {archiveMutation.isError && (
          <p className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
            {archiveMutation.error instanceof Error ? archiveMutation.error.message : 'L’archivage a échoué.'}
          </p>
        )}

        {confirmArchive && (
          <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4" role="group" aria-label="Confirmer l’archivage">
            <p className="text-sm font-medium text-gym-black">Archiver {fullName} ?</p>
            <p className="mt-1 text-sm text-gym-secondary">Le dossier sera conservé et son statut passera à inactif.</p>
            <div className="mt-3 flex gap-2">
              <button
                className="rounded-lg bg-red-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
                disabled={archiveMutation.isPending}
                onClick={() => void handleArchive()}
              >
                {archiveMutation.isPending ? 'Archivage…' : 'Confirmer l’archivage'}
              </button>
              <button className="rounded-lg border border-border bg-white px-3 py-2 text-sm" onClick={() => setConfirmArchive(false)}>
                Annuler
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
