import { useForm, type SubmitHandler } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import type { Member, MemberInput, MemberStatus } from '../types/member';

interface MemberFormProps {
  member?: Member;
  isSubmitting: boolean;
  errorMessage?: string;
  submitLabel: string;
  onSubmit: (input: MemberInput) => Promise<void>;
}

const memberSchema = z.object({
  firstName: z.string().trim().min(1, 'Le prénom est obligatoire.').max(80, '80 caractères maximum.'),
  lastName: z.string().trim().min(1, 'Le nom est obligatoire.').max(80, '80 caractères maximum.'),
  email: z.string().trim().email('Saisissez une adresse e-mail valide.').max(254),
  phone: z.string().trim().min(1, 'Le téléphone est obligatoire.').max(40),
  locationId: z.string().trim().min(1, 'L’identifiant du club est obligatoire.').max(100),
  birthDate: z.string().refine((value) => !value || (value < new Date().toISOString().slice(0, 10)), 'La date de naissance doit être passée.'),
  status: z.enum(['ACTIVE', 'INACTIVE', 'LEAD']),
});

type MemberFormValues = z.infer<typeof memberSchema>;

const fieldClass = 'mt-1.5 block w-full rounded-lg border border-border px-3 py-2.5 font-normal outline-none focus:border-gym-red focus:ring-2 focus:ring-gym-red/20';

export function MemberForm({ member, isSubmitting, errorMessage, submitLabel, onSubmit }: MemberFormProps) {
  const { register, handleSubmit, formState: { errors } } = useForm<MemberFormValues>({
    resolver: zodResolver(memberSchema),
    defaultValues: {
      firstName: member?.firstName ?? '',
      lastName: member?.lastName ?? '',
      email: member?.email ?? '',
      phone: member?.phone ?? '',
      locationId: member?.locationId ?? '',
      birthDate: member?.birthDate ?? '',
      status: member?.status ?? 'LEAD',
    },
  });

  const submit: SubmitHandler<MemberFormValues> = async (values) => {
    const { birthDate, ...rest } = values;
    await onSubmit({ ...rest, status: values.status as MemberStatus, birthDate: birthDate || null });
  };

  return (
    <form className="space-y-5" onSubmit={handleSubmit(submit)} noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-gym-black">Prénom
          <input autoComplete="given-name" className={fieldClass} maxLength={80} {...register('firstName')} />
          {errors.firstName && <span className="mt-1 block text-xs text-red-700">{errors.firstName.message}</span>}
        </label>
        <label className="block text-sm font-medium text-gym-black">Nom
          <input autoComplete="family-name" className={fieldClass} maxLength={80} {...register('lastName')} />
          {errors.lastName && <span className="mt-1 block text-xs text-red-700">{errors.lastName.message}</span>}
        </label>
        <label className="block text-sm font-medium text-gym-black">Adresse e-mail
          <input autoComplete="email" className={fieldClass} maxLength={254} type="email" {...register('email')} />
          {errors.email && <span className="mt-1 block text-xs text-red-700">{errors.email.message}</span>}
        </label>
        <label className="block text-sm font-medium text-gym-black">Téléphone
          <input autoComplete="tel" className={fieldClass} maxLength={40} type="tel" {...register('phone')} />
          {errors.phone && <span className="mt-1 block text-xs text-red-700">{errors.phone.message}</span>}
        </label>
        <label className="block text-sm font-medium text-gym-black">Identifiant du club
          <input className={fieldClass} maxLength={100} {...register('locationId')} />
          {errors.locationId && <span className="mt-1 block text-xs text-red-700">{errors.locationId.message}</span>}
        </label>
        <label className="block text-sm font-medium text-gym-black">Date de naissance
          <input className={fieldClass} type="date" {...register('birthDate')} />
          {errors.birthDate && <span className="mt-1 block text-xs text-red-700">{errors.birthDate.message}</span>}
        </label>
        <label className="block text-sm font-medium text-gym-black sm:col-span-2">Statut
          <select className={`${fieldClass} bg-white sm:max-w-sm`} {...register('status')}>
            <option value="LEAD">Prospect</option>
            <option value="ACTIVE">Actif</option>
            <option value="INACTIVE">Inactif</option>
          </select>
        </label>
      </div>

      {errorMessage && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{errorMessage}</p>}

      <div className="flex flex-wrap gap-3 border-t border-border pt-5">
        <button className="rounded-lg bg-gym-red px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60" disabled={isSubmitting} type="submit">
          {isSubmitting ? 'Enregistrement…' : submitLabel}
        </button>
      </div>
    </form>
  );
}
