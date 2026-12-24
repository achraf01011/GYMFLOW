import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/useAuth';
import { apiErrorMessage } from '@/features/shared/utils/apiErrorMessage';
import type { Sprint3Actor } from '../services/classesApi';
import { classesApi } from '../services/classesApi';
import type { FitnessClassCategory, FitnessClassInput, FitnessClassLevel } from '../types/fitnessClass';

const schema = z.object({
  name: z.string().trim().min(1, 'Saisissez un nom.').max(120, '120 caractères maximum.'),
  category: z.enum(['CARDIO', 'STRENGTH', 'MIND_BODY', 'COMBAT', 'AQUATIC']),
  description: z.string().max(2000, '2000 caractères maximum.'),
  durationMinutes: z.coerce.number().int('Saisissez une durée entière.').min(1).max(600),
  level: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'ALL_LEVELS']),
});
type CourseFormValues = z.infer<typeof schema>;
const inputClass = 'mt-1.5 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-gym-red focus:ring-2 focus:ring-gym-red/20';
const blank: CourseFormValues = { name: '', category: 'CARDIO', description: '', durationMinutes: 45, level: 'ALL_LEVELS' };
const queryKey = ['sprint3', 'classes'] as const;
const categoryLabel: Record<FitnessClassCategory, string> = { CARDIO: 'Cardio', STRENGTH: 'Renforcement', MIND_BODY: 'Corps et esprit', COMBAT: 'Combat', AQUATIC: 'Aquatique' };
const levelLabel: Record<FitnessClassLevel, string> = { BEGINNER: 'Débutant', INTERMEDIATE: 'Intermédiaire', ADVANCED: 'Avancé', ALL_LEVELS: 'Tous niveaux' };

function actorFromAuth(state: ReturnType<typeof useAuth>['state']): Sprint3Actor | null {
  if (state.status !== 'authenticated') return null;
  return { role: state.user.role, userId: String(state.user.id), linkedEntityId: state.user.linkedEntityId };
}

export function CourseManagementPage() {
  const auth = useAuth();
  const actor = actorFromAuth(auth.state);
  const client = useQueryClient();
  const courses = useQuery({ queryKey, queryFn: () => classesApi.list(actor!) });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const form = useForm<CourseFormValues>({ resolver: zodResolver(schema), defaultValues: blank });
  const create = useMutation({ mutationFn: (input: FitnessClassInput) => classesApi.create(input, actor!), onSuccess: async () => { await client.invalidateQueries({ queryKey }); toast.success('Cours créé.'); form.reset(blank); } });
  const update = useMutation({ mutationFn: ({ id, input }: { id: string; input: FitnessClassInput }) => classesApi.update(id, input, actor!), onSuccess: async () => { await client.invalidateQueries({ queryKey: ['sprint3'] }); toast.success('Cours modifié.'); setEditingId(null); form.reset(blank); } });
  const remove = useMutation({ mutationFn: (id: string) => classesApi.delete(id, actor!), onSuccess: async () => { await client.invalidateQueries({ queryKey: ['sprint3'] }); toast.success('Cours supprimé.'); setDeleteId(null); } });
  const submit: SubmitHandler<CourseFormValues> = async (values) => {
    const input: FitnessClassInput = { ...values };
    try {
      if (editingId) await update.mutateAsync({ id: editingId, input });
      else await create.mutateAsync(input);
    } catch (error) { toast.error(apiErrorMessage(error, 'Impossible d’enregistrer le cours.')); }
  };
  const edit = (course: NonNullable<typeof courses.data>[number]) => {
    setEditingId(course.id);
    form.reset({ name: course.name, category: course.category ?? 'CARDIO', description: course.description ?? '', durationMinutes: course.durationMinutes, level: course.level ?? 'ALL_LEVELS' });
    document.getElementById('course-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const busy = create.isPending || update.isPending;
  const error = courses.error;

  return <div className="space-y-6">
    <header><p className="text-xs font-bold uppercase tracking-[.2em] text-gym-red">GYMFLOW · UC7</p><h1 className="mt-2 text-3xl font-bold text-gym-black">Catalogue des cours</h1><p className="mt-2 text-sm text-slate-500">Gérez les définitions réutilisables des cours collectifs.</p></header>
    <section id="course-form" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-lg font-bold">{editingId ? 'Modifier un cours' : 'Ajouter un cours'}</h2><p className="mt-1 text-sm text-slate-500">Les séances planifiées sont gérées séparément dans le planning de gestion.</p></div>{editingId && <button type="button" onClick={() => { setEditingId(null); form.reset(blank); }} className="rounded-lg border px-3 py-2 text-sm">Annuler la modification</button>}</div>
      <form className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-5" onSubmit={form.handleSubmit(submit)} noValidate>
        <label className="text-sm font-medium xl:col-span-2">Nom<input className={inputClass} maxLength={120} {...form.register('name')} />{form.formState.errors.name && <span className="mt-1 block text-xs text-red-700">{form.formState.errors.name.message}</span>}</label>
        <label className="text-sm font-medium">Catégorie<select className={inputClass} {...form.register('category')}>{(Object.keys(categoryLabel) as FitnessClassCategory[]).map((value) => <option value={value} key={value}>{categoryLabel[value]}</option>)}</select></label>
        <label className="text-sm font-medium">Durée (minutes)<input className={inputClass} type="number" min="1" max="600" {...form.register('durationMinutes')} />{form.formState.errors.durationMinutes && <span className="mt-1 block text-xs text-red-700">{form.formState.errors.durationMinutes.message}</span>}</label>
        <label className="text-sm font-medium">Niveau<select className={inputClass} {...form.register('level')}>{(Object.keys(levelLabel) as FitnessClassLevel[]).map((value) => <option value={value} key={value}>{levelLabel[value]}</option>)}</select></label>
        <label className="text-sm font-medium md:col-span-2 xl:col-span-4">Description<textarea className={inputClass} rows={2} maxLength={2000} {...form.register('description')} />{form.formState.errors.description && <span className="mt-1 block text-xs text-red-700">{form.formState.errors.description.message}</span>}</label>
        <div className="flex items-end"><button disabled={busy} className="w-full rounded-xl bg-gym-red px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{busy ? 'Enregistrement…' : editingId ? 'Enregistrer les changements' : 'Créer le cours'}</button></div>
      </form>
    </section>
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm" aria-label="Catalogue des cours">
      {courses.isPending ? <p role="status" className="p-6 text-sm text-slate-500">Chargement des cours…</p>
        : error ? <div role="alert" className="p-6"><p className="font-semibold text-red-700">Impossible de charger les cours.</p><p className="mt-1 text-sm text-slate-600">{apiErrorMessage(error, 'Une erreur est survenue.')}</p><button className="mt-3 text-sm font-semibold text-gym-red" onClick={() => void courses.refetch()}>Réessayer</button></div>
          : !courses.data?.length ? <p className="p-8 text-center text-sm text-slate-500">Aucun cours. Créez le premier cours avec le formulaire ci-dessus.</p>
            : <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3">Cours</th><th className="px-4 py-3">Catégorie</th><th className="px-4 py-3">Durée</th><th className="px-4 py-3">Niveau</th><th className="px-4 py-3">Actions</th></tr></thead><tbody className="divide-y divide-slate-100">{courses.data.map((course) => <tr key={course.id}><td className="px-4 py-4"><p className="font-semibold">{course.name}</p><p className="mt-1 max-w-lg text-xs text-slate-500">{course.description || 'Aucune description.'}</p></td><td className="px-4 py-4">{course.category ? categoryLabel[course.category] : '—'}</td><td className="px-4 py-4">{course.durationMinutes} min</td><td className="px-4 py-4">{course.level ? levelLabel[course.level] : '—'}</td><td className="px-4 py-4"><div className="flex gap-2"><button onClick={() => edit(course)} className="rounded-lg border px-3 py-1.5 text-xs font-semibold">Modifier</button><button onClick={() => setDeleteId(course.id)} className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700">Supprimer</button></div></td></tr>)}</tbody></table></div>}
    </section>
    {deleteId && <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"><section role="alertdialog" aria-modal="true" aria-labelledby="delete-course-title" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"><h2 id="delete-course-title" className="text-lg font-bold">Supprimer ce cours ?</h2><p className="mt-2 text-sm text-slate-600">Un cours utilisé par une séance ne peut pas être supprimé. Les séances ne seront jamais effacées en cascade.</p>{remove.error && <p role="alert" className="mt-3 text-sm text-red-700">{apiErrorMessage(remove.error, 'La suppression a échoué.')}</p>}<div className="mt-5 flex justify-end gap-2"><button onClick={() => { setDeleteId(null); remove.reset(); }} className="rounded-lg border px-4 py-2 text-sm">Garder</button><button disabled={remove.isPending} onClick={() => remove.mutate(deleteId)} className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{remove.isPending ? 'Suppression…' : 'Supprimer'}</button></div></section></div>}
  </div>;
}
