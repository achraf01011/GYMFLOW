import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/useAuth';
import { RouteLoading } from '@/components/shared/RouteLoading';
import type { AppRole } from '@/types/api';
import { AuthShell } from '../components/AuthShell';

const schema = z.object({
  email: z.string().email('Adresse e-mail invalide.'),
  password: z.string().min(8, '8 caractères minimum.'),
  confirmPassword: z.string().min(1, 'Confirmez votre mot de passe.'),
}).refine((values) => values.password === values.confirmPassword, {
  path: ['confirmPassword'],
  message: 'Les mots de passe ne correspondent pas.',
});
type Values = z.infer<typeof schema>;

const home = (role: AppRole) => role === 'ADMIN' ? '/admin/dashboard' : role === 'COACH' ? '/coach/dashboard' : '/adherent/dashboard';

export function RegisterPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [show, setShow] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema) });

  if (auth.state.status === 'loading') return <RouteLoading />;
  if (auth.state.status === 'authenticated') return <Navigate to={home(auth.state.user.role)} replace />;

  const submit = handleSubmit(async ({ email, password }) => {
    try {
      const user = await auth.register({ email, password });
      toast.success('Compte adhérent créé. Bienvenue chez GYMFLOW !');
      navigate(home(user.role), { replace: true });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Inscription impossible.');
    }
  });

  const field = (key: 'email' | 'password', label: string, type = 'text') => (
    <label className="block text-sm font-medium">{label}
      <input {...register(key)} type={type} autoComplete={key === 'email' ? 'email' : 'new-password'} className="mt-2 w-full rounded-xl border border-white/10 bg-white/[.04] px-4 py-3 outline-none focus:border-[#E63946] focus:ring-2 focus:ring-[#E63946]/20" />
      {errors[key] && <span className="mt-1 block text-xs text-red-300">{errors[key]?.message}</span>}
    </label>
  );

  return <AuthShell mode="register">
    <p className="text-xs font-bold uppercase tracking-[.2em] text-[#E63946]">Rejoignez le mouvement</p>
    <h1 className="mt-2 text-3xl font-bold">Créer votre compte.</h1>
    <p className="mt-2 text-sm text-white/55">Votre compte adhérent est créé avec votre adresse e-mail.</p>
    {auth.state.status === 'error' && <p role="alert" className="mt-4 rounded-lg border border-amber-300/20 bg-amber-300/10 p-3 text-sm text-amber-100">{auth.state.message}</p>}
    <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
      {field('email', 'Adresse e-mail', 'email')}
      <label className="block text-sm font-medium">Mot de passe
        <span className="relative mt-2 block">
          <input {...register('password')} type={show ? 'text' : 'password'} autoComplete="new-password" className="w-full rounded-xl border border-white/10 bg-white/[.04] px-4 py-3 pr-12 outline-none focus:border-[#E63946]" />
          <button type="button" aria-label={show ? 'Masquer le mot de passe' : 'Afficher le mot de passe'} onClick={() => setShow((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
        </span>
        {errors.password && <span className="mt-1 block text-xs text-red-300">{errors.password.message}</span>}
      </label>
      <label className="block text-sm font-medium">Confirmer le mot de passe
        <input {...register('confirmPassword')} type="password" autoComplete="new-password" className="mt-2 w-full rounded-xl border border-white/10 bg-white/[.04] px-4 py-3 outline-none focus:border-[#E63946]" />
        {errors.confirmPassword && <span className="mt-1 block text-xs text-red-300">{errors.confirmPassword.message}</span>}
      </label>
      <button disabled={isSubmitting} className="w-full rounded-xl bg-[#E63946] py-3.5 font-bold transition hover:bg-[#C62828] disabled:opacity-60">{isSubmitting ? 'Création…' : 'Créer un compte adhérent'}</button>
    </form>
    <p className="mt-5 text-center text-sm text-white/55">Déjà inscrit ? <Link to="/login" className="font-semibold text-[#ff6974]">Se connecter</Link></p>
  </AuthShell>;
}
