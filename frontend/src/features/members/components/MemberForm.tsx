import { useState, type FormEvent } from 'react';
import type { Member, MemberInput, MemberStatus } from '../types/member';

interface MemberFormProps {
  member?: Member;
  isSubmitting: boolean;
  errorMessage?: string;
  submitLabel: string;
  onSubmit: (input: MemberInput) => Promise<void>;
}

export function MemberForm({ member, isSubmitting, errorMessage, submitLabel, onSubmit }: MemberFormProps) {
  const [firstName, setFirstName] = useState(member?.firstName ?? '');
  const [lastName, setLastName] = useState(member?.lastName ?? '');
  const [email, setEmail] = useState(member?.email ?? '');
  const [phone, setPhone] = useState(member?.phone ?? '');
  const [locationId, setLocationId] = useState(member?.locationId ?? '');
  const [birthDate, setBirthDate] = useState(member?.birthDate ?? '');
  const [status, setStatus] = useState<MemberStatus>(member?.status ?? 'LEAD');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSubmit({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      locationId: locationId.trim(),
      birthDate: birthDate || null,
      status,
    });
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-gym-black">
          Prénom
          <input
            autoComplete="given-name"
            className="mt-1.5 block w-full rounded-lg border border-border px-3 py-2.5 font-normal outline-none focus:border-gym-red focus:ring-2 focus:ring-gym-red/20"
            maxLength={80}
            onChange={(event) => setFirstName(event.target.value)}
            required
            value={firstName}
          />
        </label>
        <label className="block text-sm font-medium text-gym-black">
          Nom
          <input
            autoComplete="family-name"
            className="mt-1.5 block w-full rounded-lg border border-border px-3 py-2.5 font-normal outline-none focus:border-gym-red focus:ring-2 focus:ring-gym-red/20"
            maxLength={80}
            onChange={(event) => setLastName(event.target.value)}
            required
            value={lastName}
          />
        </label>
        <label className="block text-sm font-medium text-gym-black">
          Adresse e-mail
          <input
            autoComplete="email"
            className="mt-1.5 block w-full rounded-lg border border-border px-3 py-2.5 font-normal outline-none focus:border-gym-red focus:ring-2 focus:ring-gym-red/20"
            onChange={(event) => setEmail(event.target.value)}
            required
            type="email"
            value={email}
          />
        </label>
        <label className="block text-sm font-medium text-gym-black">
          Téléphone
          <input
            autoComplete="tel"
            className="mt-1.5 block w-full rounded-lg border border-border px-3 py-2.5 font-normal outline-none focus:border-gym-red focus:ring-2 focus:ring-gym-red/20"
            onChange={(event) => setPhone(event.target.value)}
            required
            type="tel"
            value={phone}
          />
        </label>
        <label className="block text-sm font-medium text-gym-black">
          Identifiant du club
          <input
            className="mt-1.5 block w-full rounded-lg border border-border px-3 py-2.5 font-normal outline-none focus:border-gym-red focus:ring-2 focus:ring-gym-red/20"
            onChange={(event) => setLocationId(event.target.value)}
            required
            value={locationId}
          />
          <span className="mt-1 block text-xs font-normal text-gym-secondary">
            Champ provisoire : le sélecteur de club dépend du contrat backend.
          </span>
        </label>
        <label className="block text-sm font-medium text-gym-black">
          Date de naissance
          <input
            className="mt-1.5 block w-full rounded-lg border border-border px-3 py-2.5 font-normal outline-none focus:border-gym-red focus:ring-2 focus:ring-gym-red/20"
            onChange={(event) => setBirthDate(event.target.value)}
            type="date"
            value={birthDate ?? ''}
          />
        </label>
        <label className="block text-sm font-medium text-gym-black sm:col-span-2">
          Statut
          <select
            className="mt-1.5 block w-full rounded-lg border border-border bg-white px-3 py-2.5 font-normal outline-none focus:border-gym-red focus:ring-2 focus:ring-gym-red/20 sm:max-w-sm"
            onChange={(event) => setStatus(event.target.value as MemberStatus)}
            value={status}
          >
            <option value="LEAD">Prospect</option>
            <option value="ACTIVE">Actif</option>
            <option value="INACTIVE">Inactif</option>
          </select>
        </label>
      </div>

      {errorMessage && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {errorMessage}
        </p>
      )}

      <div className="flex flex-wrap gap-3 border-t border-border pt-5">
        <button
          className="rounded-lg bg-gym-red px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? 'Enregistrement…' : submitLabel}
        </button>
      </div>
    </form>
  );
}
