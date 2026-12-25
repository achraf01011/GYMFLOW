import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/useAuth';
import { apiErrorMessage } from '@/features/shared/utils/apiErrorMessage';
import { coachesApi, type CreateCoachInput, type UpdateCoachInput } from '../services/coachesApi';
import type { BackendCoach } from '../types/backendCoach';
import { RevealOnScroll } from '@/features/auth/components/MotionKit';

const schema = z.object({
  firstName: z.string().trim().min(1, 'Saisissez un prénom.').max(80, '80 caractères maximum.'),
  lastName: z.string().trim().min(1, 'Saisissez un nom.').max(80, '80 caractères maximum.'),
  email: z.string().trim().email('Saisissez un email valide.').max(254, '254 caractères maximum.'),
  password: z.string().min(12, 'Le mot de passe doit contenir au moins 12 caractères.').max(72, '72 caractères maximum.'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Les mots de passe ne correspondent pas.',
  path: ['confirmPassword'],
});

const editSchema = z.object({
  firstName: z.string().trim().min(1, 'Saisissez un prénom.').max(80, '80 caractères maximum.'),
  lastName: z.string().trim().min(1, 'Saisissez un nom.').max(80, '80 caractères maximum.'),
  email: z.string().trim().email('Saisissez un email valide.').max(254, '254 caractères maximum.'),
});

type FormValues = z.infer<typeof schema>;
type EditFormValues = z.infer<typeof editSchema>;

const inputClass = 'mt-1.5 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-gym-red focus:ring-2 focus:ring-gym-red/20';

function displayName(coach: BackendCoach) {
  return [coach.firstName, coach.lastName].filter(Boolean).join(' ') || '—';
}

function initials(coach: BackendCoach) {
  const first = coach.firstName?.[0] ?? '';
  const last = coach.lastName?.[0] ?? '';
  return (first + last).toUpperCase() || '?';
}

export function CoachManagementPage() {
  const { state } = useAuth();
  const isAdmin = state.status === 'authenticated' && state.user.role === 'ADMIN';
  const client = useQueryClient();
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [editingCoach, setEditingCoach] = useState<BackendCoach | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const coachesQuery = useQuery({
    queryKey: ['coaches'],
    queryFn: () => coachesApi.list(),
    enabled: state.status === 'authenticated',
  });

  const filtered = (coachesQuery.data ?? []).filter((coach) => {
    const term = search.toLowerCase();
    return (
      (coach.firstName ?? '').toLowerCase().includes(term) ||
      (coach.lastName ?? '').toLowerCase().includes(term) ||
      coach.email.toLowerCase().includes(term)
    );
  });

  const createForm = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { firstName: '', lastName: '', email: '', password: '', confirmPassword: '' },
  });

  const editForm = useForm<EditFormValues>({
    resolver: zodResolver(editSchema),
    defaultValues: { firstName: '', lastName: '', email: '' },
  });

  const createMutation = useMutation({
    mutationFn: (input: CreateCoachInput) => coachesApi.create(input),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ['coaches'] });
      toast.success('Coach créé avec succès.');
      setShowCreate(false);
      createForm.reset();
    },
    onError: (error) => {
      toast.error(apiErrorMessage(error, 'Impossible de créer le coach.'));
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, input }: { id: number; input: UpdateCoachInput }) => coachesApi.update(id, input),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ['coaches'] });
      toast.success('Coach modifié avec succès.');
      setEditingCoach(null);
      editForm.reset();
    },
    onError: (error) => {
      toast.error(apiErrorMessage(error, 'Impossible de modifier le coach.'));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => coachesApi.delete(id),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ['coaches'] });
      toast.success('Coach supprimé.');
      setDeleteId(null);
    },
    onError: (error) => {
      toast.error(apiErrorMessage(error, 'La suppression a échoué. Le coach possède peut-être des séances associées.'));
    },
  });

  const onCreateSubmit: SubmitHandler<FormValues> = async (values) => {
    await createMutation.mutateAsync({
      firstName: values.firstName,
      lastName: values.lastName,
      email: values.email,
      password: values.password,
    });
  };

  const onEditSubmit: SubmitHandler<EditFormValues> = async (values) => {
    if (!editingCoach) return;
    await updateMutation.mutateAsync({
      id: editingCoach.id,
      input: {
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
      },
    });
  };

  const startEdit = (coach: BackendCoach) => {
    setEditingCoach(coach);
    editForm.reset({
      firstName: coach.firstName ?? '',
      lastName: coach.lastName ?? '',
      email: coach.email,
    });
  };

  const totalCoaches = coachesQuery.data?.length ?? 0;

  return (
    <RevealOnScroll className="space-y-6">
      <header className="relative isolate overflow-hidden rounded-[26px] bg-[#151515] px-6 py-7 text-white shadow-lg sm:px-8 sm:py-9">
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/90 via-black/70 to-black/20" />
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#ff737c]">GYMFLOW · Gestion des coachs</p>
            <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Coachs</h1>
            <p className="mt-2 max-w-xl text-sm text-white/65">Gérez les comptes coach, leurs accès et leurs informations.</p>
          </div>
          {isAdmin && (
            <button
              className="rounded-xl bg-[#E63946] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-red-950/30 transition hover:-translate-y-0.5 hover:bg-[#C62828]"
              onClick={() => setShowCreate(true)}
              type="button"
            >
              + Ajouter un coach
            </button>
          )}
        </div>
      </header>

      <div className="grid gap-3 sm:grid-cols-2">
        {[
          ['Coachs enregistrés', totalCoaches, 'Comptes coach actifs'],
          ['Résultats affichés', filtered.length, search ? `Recherche : ${search}` : 'Vue complète'],
        ].map(([label, value, hint]) => (
          <article
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_8px_24px_-20px_rgba(0,0,0,.4)]"
            key={label}
          >
            <p className="text-xs font-semibold text-slate-500">{label}</p>
            <p className="mt-2 text-xl font-black text-[#171717]">{value}</p>
            <p className="mt-1 text-[11px] text-slate-400">{hint}</p>
          </article>
        ))}
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5" aria-label="Recherche des coachs">
        <label className="sr-only" htmlFor="coach-search">Rechercher un coach</label>
        <input
          className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none focus:border-gym-red focus:ring-2 focus:ring-gym-red/20"
          id="coach-search"
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Nom ou e-mail"
          type="search"
          value={search}
        />
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm" aria-label="Liste des coachs">
        {coachesQuery.isPending ? (
          <p className="p-6 text-sm text-gym-secondary" role="status">Chargement des coachs…</p>
        ) : coachesQuery.isError ? (
          <div className="p-6" role="alert">
            <p className="font-medium text-red-700">Impossible de charger les coachs.</p>
            <p className="mt-1 text-sm text-gym-secondary">{apiErrorMessage(coachesQuery.error, 'Le chargement a échoué.')}</p>
            <button
              className="mt-4 text-sm font-semibold text-gym-red"
              onClick={() => void coachesQuery.refetch()}
            >
              Réessayer
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center">
            <h2 className="font-semibold text-gym-black">Aucun coach trouvé</h2>
            <p className="mt-1 text-sm text-gym-secondary">Modifiez la recherche ou ajoutez un coach.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Coach</th>
                  <th className="px-5 py-3 font-medium">Email</th>
                  <th className="px-5 py-3"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((coach) => (
                  <tr className="transition hover:bg-red-50/30" key={coach.id}>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#171717] text-xs font-bold text-white">
                          {initials(coach)}
                        </span>
                        <div>
                          <p className="font-semibold text-gym-black">{displayName(coach)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-gym-secondary">{coach.email}</td>
                    <td className="px-5 py-4 text-right">
                      {isAdmin && (
                        <div className="flex justify-end gap-2">
                          <button
                            className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-gym-black transition hover:border-gym-red hover:text-gym-red"
                            onClick={() => startEdit(coach)}
                            type="button"
                          >
                            Modifier
                          </button>
                          <button
                            className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-50"
                            onClick={() => setDeleteId(coach.id)}
                            type="button"
                          >
                            Supprimer
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {showCreate && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
          <section
            aria-labelledby="create-coach-title"
            aria-modal="true"
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
            role="dialog"
          >
            <h2 className="text-lg font-bold text-gym-black" id="create-coach-title">
              Ajouter un coach
            </h2>
            <form className="mt-5 space-y-4" onSubmit={createForm.handleSubmit(onCreateSubmit)} noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium">
                  Prénom
                  <input className={inputClass} {...createForm.register('firstName')} />
                  {createForm.formState.errors.firstName && (
                    <span className="mt-1 block text-xs text-red-700">{createForm.formState.errors.firstName.message}</span>
                  )}
                </label>
                <label className="text-sm font-medium">
                  Nom
                  <input className={inputClass} {...createForm.register('lastName')} />
                  {createForm.formState.errors.lastName && (
                    <span className="mt-1 block text-xs text-red-700">{createForm.formState.errors.lastName.message}</span>
                  )}
                </label>
              </div>
              <label className="text-sm font-medium">
                Email
                <input className={inputClass} type="email" {...createForm.register('email')} />
                {createForm.formState.errors.email && (
                  <span className="mt-1 block text-xs text-red-700">{createForm.formState.errors.email.message}</span>
                )}
              </label>
              <label className="text-sm font-medium">
                Mot de passe
                <input className={inputClass} type="password" {...createForm.register('password')} />
                {createForm.formState.errors.password && (
                  <span className="mt-1 block text-xs text-red-700">{createForm.formState.errors.password.message}</span>
                )}
              </label>
              <label className="text-sm font-medium">
                Confirmation du mot de passe
                <input className={inputClass} type="password" {...createForm.register('confirmPassword')} />
                {createForm.formState.errors.confirmPassword && (
                  <span className="mt-1 block text-xs text-red-700">{createForm.formState.errors.confirmPassword.message}</span>
                )}
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  className="rounded-lg border px-4 py-2 text-sm"
                  onClick={() => {
                    setShowCreate(false);
                    createForm.reset();
                  }}
                  type="button"
                >
                  Annuler
                </button>
                <button
                  className="rounded-xl bg-gym-red px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                  disabled={createMutation.isPending}
                  type="submit"
                >
                  {createMutation.isPending ? 'Création…' : 'Créer le coach'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {editingCoach && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
          <section
            aria-labelledby="edit-coach-title"
            aria-modal="true"
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
            role="dialog"
          >
            <h2 className="text-lg font-bold text-gym-black" id="edit-coach-title">
              Modifier le coach
            </h2>
            <form className="mt-5 space-y-4" onSubmit={editForm.handleSubmit(onEditSubmit)} noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium">
                  Prénom
                  <input className={inputClass} {...editForm.register('firstName')} />
                  {editForm.formState.errors.firstName && (
                    <span className="mt-1 block text-xs text-red-700">{editForm.formState.errors.firstName.message}</span>
                  )}
                </label>
                <label className="text-sm font-medium">
                  Nom
                  <input className={inputClass} {...editForm.register('lastName')} />
                  {editForm.formState.errors.lastName && (
                    <span className="mt-1 block text-xs text-red-700">{editForm.formState.errors.lastName.message}</span>
                  )}
                </label>
              </div>
              <label className="text-sm font-medium">
                Email
                <input className={inputClass} type="email" {...editForm.register('email')} />
                {editForm.formState.errors.email && (
                  <span className="mt-1 block text-xs text-red-700">{editForm.formState.errors.email.message}</span>
                )}
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  className="rounded-lg border px-4 py-2 text-sm"
                  onClick={() => {
                    setEditingCoach(null);
                    editForm.reset();
                  }}
                  type="button"
                >
                  Annuler
                </button>
                <button
                  className="rounded-xl bg-gym-red px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                  disabled={updateMutation.isPending}
                  type="submit"
                >
                  {updateMutation.isPending ? 'Enregistrement…' : 'Enregistrer'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {deleteId !== null && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" role="presentation">
          <section
            aria-labelledby="delete-coach-title"
            aria-modal="true"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
            role="alertdialog"
          >
            <h2 className="text-lg font-bold text-gym-black" id="delete-coach-title">
              Supprimer ce coach ?
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Le coach sera supprimé définitivement. S'il possède des séances associées, la suppression sera refusée.
            </p>
            {deleteMutation.isError && (
              <p role="alert" className="mt-3 text-sm text-red-700">
                {apiErrorMessage(deleteMutation.error, 'La suppression a échoué.')}
              </p>
            )}
            <div className="mt-5 flex justify-end gap-2">
              <button
                className="rounded-lg border px-4 py-2 text-sm"
                onClick={() => {
                  setDeleteId(null);
                  deleteMutation.reset();
                }}
                type="button"
              >
                Annuler
              </button>
              <button
                className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                disabled={deleteMutation.isPending}
                onClick={() => deleteMutation.mutate(deleteId)}
                type="button"
              >
                {deleteMutation.isPending ? 'Suppression…' : 'Supprimer'}
              </button>
            </div>
          </section>
        </div>
      )}
    </RevealOnScroll>
  );
}