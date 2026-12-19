import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/useAuth';
import { RouteLoading } from '@/components/shared/RouteLoading';
import { dataMode } from '@/shared/config/dataMode';
import type { AppRole } from '@/types/api';
import { AuthShell } from '../components/AuthShell';

const schema = z.object({
  email: z.string().email('Saisissez une adresse e-mail valide.'),
  password: z.string().min(1, 'Saisissez votre mot de passe.'),
});
type Values = z.infer<typeof schema>;

const home = (role: AppRole) => role === 'ADMIN' ? '/admin/dashboard' : role === 'COACH' ? '/coach/dashboard' : '/adherent/dashboard';

export function LoginPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [show, setShow] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema) });

  if (auth.state.status === 'loading') return <RouteLoading />;
  if (auth.state.status === 'authenticated') return <Navigate to={home(auth.state.user.role)} replace />;

  const submit = handleSubmit(async (values) => {
    try {
      const user = await auth.login(values.email, values.password);
      toast.success('Connexion réussie.');
      navigate(home(user.role), { replace: true });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Connexion impossible.');
    }
  });

  return <AuthShell mode="login">
    <p className="text-xs font-bold uppercase tracking-[.2em] text-[#E63946]">Bienvenue chez GYMFLOW</p>
    <h1 className="mt-3 text-3xl font-bold">Ravi de vous revoir.</h1>
    <p className="mt-2 text-sm text-white/55">Connectez-vous à votre espace.</p>
    {auth.state.status === 'error' && <p role="alert" className="mt-4 rounded-lg border border-amber-300/20 bg-amber-300/10 p-3 text-sm text-amber-100">{auth.state.message}</p>}
    <form onSubmit={submit} className="mt-8 space-y-5" noValidate>
      <label className="block text-sm font-medium">Adresse e-mail
        <span className="relative mt-2 block"><Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35" size={18} />
          <input {...register('email')} type="email" autoComplete="email" placeholder="vous@exemple.ma" className="w-full rounded-xl border border-white/10 bg-white/[.04] py-3.5 pl-12 pr-4 outline-none transition placeholder:text-white/25 focus:border-[#E63946] focus:ring-2 focus:ring-[#E63946]/20" />
        </span>
        {errors.email && <span className="mt-1 block text-xs text-red-300">{errors.email.message}</span>}
      </label>
      <label className="block text-sm font-medium">Mot de passe
        <span className="relative mt-2 block"><LockKeyhole className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35" size={18} />
          <input {...register('password')} type={show ? 'text' : 'password'} autoComplete="current-password" placeholder="Votre mot de passe" className="w-full rounded-xl border border-white/10 bg-white/[.04] py-3.5 pl-12 pr-12 outline-none transition placeholder:text-white/25 focus:border-[#E63946] focus:ring-2 focus:ring-[#E63946]/20" />
          <button type="button" onClick={() => setShow((value) => !value)} aria-label={show ? 'Masquer le mot de passe' : 'Afficher le mot de passe'} className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-white/50">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
        </span>
        {errors.password && <span className="mt-1 block text-xs text-red-300">{errors.password.message}</span>}
      </label>
      <button disabled={isSubmitting} className="w-full rounded-xl bg-[#E63946] py-3.5 font-bold shadow-lg shadow-[#E63946]/20 transition hover:-translate-y-0.5 hover:bg-[#C62828] disabled:opacity-60">{isSubmitting ? 'Connexion…' : 'Se connecter'}</button>
    </form>
    {dataMode === 'mock' && <div className="mt-6 rounded-xl border border-white/10 bg-white/[.03] p-4">
      <p className="text-xs font-semibold text-white/70">Compte de démonstration</p>
      <p className="mt-1 text-xs text-white/45">admin@example.test · coach@example.test · sara.elamrani@example.test</p>
      <p className="mt-1 text-xs text-white/45">Mot de passe : GymFlow2026!</p>
    </div>}
    <p className="mt-6 text-center text-sm text-white/55">Nouveau chez nous ? <Link to="/register" className="font-semibold text-[#ff6974] hover:underline">Créer un compte</Link></p>
  </AuthShell>;
}
