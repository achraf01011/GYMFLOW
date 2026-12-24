import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { authService } from '@/features/auth/services/authService';
import { clearAuthToken, getAuthToken, setAuthToken } from '@/features/auth/services/authTokenStorage';
import { AUTH_UNAUTHORIZED_EVENT } from '@/services/axiosInstance';
import { AuthContext, type AuthState, type AuthUser } from './AuthContextDefinition';

interface AuthProviderProps {
  children: ReactNode;
}

const unauthenticated: AuthState = { status: 'unauthenticated' };

export function AuthProvider({ children }: AuthProviderProps) {
  const [state, setState] = useState<AuthState>({ status: 'loading' });

  useEffect(() => {
    const handleUnauthorized = () => setState(unauthenticated);
    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
    return () => window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
  }, []);

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      setState(unauthenticated);
      return;
    }

    let active = true;
    authService.getCurrentUser()
      .then((user) => { if (active) setState({ status: 'authenticated', user }); })
      .catch((error: unknown) => {
        if (!active) return;
        if (!getAuthToken()) {
          setState(unauthenticated);
        } else {
          setState({ status: 'error', message: error instanceof Error ? error.message : 'Impossible de vérifier la session.' });
        }
      });

    return () => { active = false; };
  }, []);

  const value = useMemo(() => ({
    state,
    async login(email: string, password: string): Promise<AuthUser> {
      const session = await authService.login({ email, password });
      setAuthToken(session.token);
      setState({ status: 'authenticated', user: session.user });
      return session.user;
    },
    async register(input: { email: string; password: string }): Promise<AuthUser> {
      const session = await authService.register(input);
      setAuthToken(session.token);
      setState({ status: 'authenticated', user: session.user });
      return session.user;
    },
    logout() {
      clearAuthToken();
      setState(unauthenticated);
    },
  }), [state]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
