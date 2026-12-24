import { Link, useNavigate, useParams } from 'react-router-dom';
import { MemberForm } from '../components/MemberForm';
import { useCreateMember, useMember, useUpdateMember } from '../hooks/useMembers';
import type { MemberInput } from '../types/member';
import { apiErrorMessage } from '@/features/shared/utils/apiErrorMessage';

export function MemberEditorPage() {
  const { memberId } = useParams<{ memberId: string }>();
  const navigate = useNavigate();
  const isEditing = Boolean(memberId);
  const memberQuery = useMember(memberId ?? '');
  const createMutation = useCreateMember();
  const updateMutation = useUpdateMember();
  const activeMutation = isEditing ? updateMutation : createMutation;

  async function handleSubmit(input: MemberInput) {
    try {
      if (memberId) {
        const member = await updateMutation.mutateAsync({ id: memberId, input });
        navigate(`/admin/members/${encodeURIComponent(member.id)}`);
        return;
      }

      const member = await createMutation.mutateAsync(input);
      navigate(`/admin/members/${encodeURIComponent(member.id)}`);
    } catch {
      // The mutation exposes the error to the form; no page-level throw is needed.
    }
  }

  if (isEditing && memberQuery.isPending) {
    return <p className="text-sm text-gym-secondary" role="status">Chargement du dossier…</p>;
  }

  if (isEditing && (memberQuery.isError || !memberQuery.data)) {
    return (
      <section role="alert" className="rounded-xl border border-border bg-white p-6">
        <h1 className="text-xl font-semibold text-gym-black">Membre introuvable</h1>
        <p className="mt-2 text-sm text-gym-secondary">{memberQuery.error?.message ?? 'Aucun dossier ne correspond à cet identifiant.'}</p>
        <Link className="mt-4 inline-block text-sm font-semibold text-gym-red" to="/admin/members">Retour à la liste</Link>
      </section>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div>
        <Link className="text-sm font-medium text-gym-red hover:underline" to={isEditing && memberId ? `/admin/members/${encodeURIComponent(memberId)}` : '/admin/members'}>
          ← Retour
        </Link>
        <h1 className="mt-3 text-2xl font-semibold text-gym-black">
          {isEditing ? 'Modifier le membre' : 'Ajouter un membre'}
        </h1>
      </div>

      <section className="rounded-xl border border-border bg-white p-5 shadow-sm md:p-7">
        <MemberForm
          errorMessage={activeMutation.isError ? apiErrorMessage(activeMutation.error, 'L’enregistrement a échoué.') : undefined}
          isSubmitting={activeMutation.isPending}
          member={memberQuery.data}
          onSubmit={handleSubmit}
          submitLabel={isEditing ? 'Enregistrer les modifications' : 'Créer le membre'}
        />
      </section>
    </div>
  );
}
