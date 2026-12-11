import { useMemo, useState, type ReactNode } from 'react';
import type { MockUser } from '@/features/auth/mocks/users';
import { mockAuthService } from '@/features/auth/services/mockAuthService';
import { dataMode } from '@/shared/config/dataMode';
import { AuthContext, type AuthState } from './AuthContextDefinition';

interface AuthProviderProps {
  children: ReactNode;
}

/** In-memory role preview in Mock mode; API authentication remains unconfigured. */
export function AuthProvider({ children }: AuthProviderProps) {
  const [previewUser, setPreviewUser] = useState<MockUser | null>(null);

  const value = useMemo(() => {
    const state: AuthState = dataMode !== 'mock'
      ? { status: 'unconfigured' }
      : previewUser
        ? { status: 'authenticated', user: previewUser }
        : { status: 'unauthenticated' };

    return {
      state,
      previewUsers: mockAuthService.listPreviewUsers(),
      async loginAs(userId: string) {
        setPreviewUser(mockAuthService.getPreviewUser(userId));
      },
      async login(email: string, password: string) {
        setPreviewUser(await mockAuthService.login(email, password));
      },
      async register(input: { firstName: string; lastName: string; email: string; phone: string; password: string }) {
        setPreviewUser(await mockAuthService.register({ name: `${input.firstName.trim()} ${input.lastName.trim()}`, email: input.email, password: input.password }));
      },
      logout() {
        setPreviewUser(null);
      },
    };
  }, [previewUser]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
