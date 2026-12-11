import { createContext } from 'react';
import type { MockUser } from '@/features/auth/mocks/users';

export type AppRole = 'ADMIN' | 'COACH' | 'ADHERENT';

export type AuthState =
  | { status: 'unconfigured' }
  | { status: 'unauthenticated' }
  | { status: 'authenticated'; user: MockUser };

export interface AuthContextValue {
  state: AuthState;
  previewUsers: MockUser[];
  loginAs: (userId: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (input: { firstName: string; lastName: string; email: string; phone: string; password: string }) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue>({
  state: { status: 'unconfigured' },
  previewUsers: [],
  loginAs: async () => {},
  login: async () => {},
  register: async () => {},
  logout: () => {},
});
