
import { useState } from 'react';
import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import { useAuth } from '@/contexts/useAuth';
import { apiErrorMessage } from '@/features/shared/utils/apiErrorMessage';
import { progressApi } from '../services/progressApi';
import type { ProgressRecord } from '../types/progressRecord';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

const ROLE = 'ADHERENT';

const formSchema = z.object({
  weight: z.coerce.number()
    .positive('Le poids doit être positif')
    .max(500, 'Le poids est trop élevé'),
  bodyFatPercentage: z.coerce.number()
    .min(5, 'Minimum 5 %')
    .max(50, 'Maximum 50 %'),
  waistCircumference: z.coerce.number()
    .min(30, 'Minimum 30 cm')
    .max(150, 'Maximum 150 cm'),
  measurementDate: z.string().min(1, 'La date est requise'),
});

type FormValues = z.infer<typeof formSchema>;

export function AdherentProgressPage() {
  const { state } = useAuth();
  const queryClient = useQueryClient();
  const [successMessage, setSuccessMessage] = useState('');

  const {
    data,
    isPending,
    isError,
    error,
  } = useQuery<ProgressRecord[]>({
    queryKey: ['adherent-progress'],
    queryFn: () => progressApi.list(),
    enabled:
      state.status === 'authenticated' &&
      state.user.role === ROLE,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      measurementDate: new Date().toISOString().slice(0, 10),
    },
  });

  const createMutation = useMutation({
    mutationFn: (values: FormValues) => progressApi.create(values),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['adherent-progress'],
      });
      reset({
        measurementDate: new Date().toISOString().slice(0, 10),
      });
      setSuccessMessage('Votre mesure a été enregistrée avec succès.');
    },
  });

  const onSubmit = (values: FormValues) => {
    setSuccessMessage('');
    createMutation.mutate(values);
  };

  if (state.status !== 'authenticated' || state.user.role !== ROLE) {
    return (
      <main className="p-8">
        <p className="text-red-600">
          Accès réservé aux adhérents.
        </p>
      </main>
    );
  }

  if (isPending) {
    return (
      <main className="p-8">
        <p className="text-slate-500">
          Chargement de votre suivi physique...
        </p>
      </main>
    );
  }

  if (isError) {
    return (
      <main className="p-8">
        <h1 className="mb-4 text-2xl font-bold">
          Mon suivi physique
        </h1>
        <div className="rounded-xl border border-red-200 bg-white p-6">
          <p className="font-semibold text-red-600">
            Impossible de charger votre suivi.
          </p>
          <p className="mt-2 text-sm text-slate-600">
            {apiErrorMessage(error, 'Une erreur est survenue.')}
          </p>
        </div>
      </main>
    );
  }

  const records = data ?? [];
  const latestRecord = records[0];

  return (
    <main className="space-y-8 p-6">
      <header className="border-b border-slate-200 pb-6">
        <h1 className="text-3xl font-black text-[#171717]">
          Mon suivi physique
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Consultez et suivez l'évolution de vos mesures physiques.
        </p>
      </header>

      {/* Vue d'ensemble */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-[#171717]">
          Vue d'ensemble
        </h2>

        {latestRecord ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-sm text-slate-500">Dernier poids</p>
              <p className="mt-2 text-3xl font-black text-[#171717]">
                {latestRecord.weight} kg
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-sm text-slate-500">Masse grasse</p>
              <p className="mt-2 text-3xl font-black text-[#171717]">
                {latestRecord.bodyFatPercentage} %
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-sm text-slate-500">Tour de taille</p>
              <p className="mt-2 text-3xl font-black text-[#171717]">
                {latestRecord.waistCircumference} cm
              </p>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-center">
            <p className="text-sm text-slate-500">
              Aucune mesure enregistrée pour le moment.
            </p>
          </div>
        )}
      </section>

      {/* Historique */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-[#171717]">
          Historique des mesures
        </h2>

        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-slate-50 text-slate-500">
              <tr>
                <th className="p-4">Date</th>
                <th className="p-4">Poids (kg)</th>
                <th className="p-4">Masse grasse (%)</th>
                <th className="p-4">Tour de taille (cm)</th>
              </tr>
            </thead>

            <tbody>
              {records.length > 0 ? (
                records.map((record) => (
                  <tr key={record.id} className="border-b border-slate-100">
                    <td className="p-4">
                      {record.measurementDate
                        ? new Intl.DateTimeFormat('fr-FR').format(
                            new Date(record.measurementDate),
                          )
                        : '—'}
                    </td>
                    <td className="p-4">{record.weight}</td>
                    <td className="p-4">{record.bodyFatPercentage}</td>
                    <td className="p-4">{record.waistCircumference}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={4}
                    className="p-8 text-center text-slate-400"
                  >
                    Aucun historique disponible.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Ajouter une mesure */}
      <section className="max-w-2xl space-y-5 rounded-xl border border-slate-200 bg-white p-6">
        <div>
          <h2 className="text-xl font-bold text-[#171717]">
            Ajouter une mesure
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Enregistrez vos nouvelles données physiques.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium">
              Poids (kg)
            </label>
            <input
              type="number"
              step="0.1"
              {...register('weight')}
              className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-red-700"
              placeholder="Ex : 75.5"
            />
            {errors.weight && (
              <p className="mt-1 text-sm text-red-600">
                {errors.weight.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Masse grasse (%)
            </label>
            <input
              type="number"
              step="0.1"
              {...register('bodyFatPercentage')}
              className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-red-700"
              placeholder="Ex : 18"
            />
            {errors.bodyFatPercentage && (
              <p className="mt-1 text-sm text-red-600">
                {errors.bodyFatPercentage.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Tour de taille (cm)
            </label>
            <input
              type="number"
              step="0.1"
              {...register('waistCircumference')}
              className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-red-700"
              placeholder="Ex : 85"
            />
            {errors.waistCircumference && (
              <p className="mt-1 text-sm text-red-600">
                {errors.waistCircumference.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Date de mesure
            </label>
            <input
              type="date"
              {...register('measurementDate')}
              className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-red-700"
            />
            {errors.measurementDate && (
              <p className="mt-1 text-sm text-red-600">
                {errors.measurementDate.message}
              </p>
            )}
          </div>

          {successMessage && (
            <p className="text-sm text-green-600">
              {successMessage}
            </p>
          )}

          {createMutation.isError && (
            <p className="text-sm text-red-600">
              {apiErrorMessage(
                createMutation.error,
                "Impossible d'enregistrer la mesure.",
              )}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting || createMutation.isPending}
            className="w-full rounded-lg bg-[#171717] px-5 py-3 font-semibold text-white transition hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {createMutation.isPending
              ? 'Enregistrement...'
              : 'Enregistrer la mesure'}
          </button>
        </form>
      </section>
    </main>
  );
}
