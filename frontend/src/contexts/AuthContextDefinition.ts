import { createContext } from 'react';
import type { User } from '@/types/api';

export type { AppRole } from '@/types/api';

export type AuthUser = Omit<User, 'id'> & {
  id: number | string;
  name?: string;
  linkedEntityId?: string;
};

export type AuthState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'unauthenticated' }
  | { status: 'authenticated'; user: AuthUser };

export interface AuthContextValue {
  state: AuthState;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (input: { email: string; password: string }) => Promise<AuthUser>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue>({
  state: { status: 'loading' },
  login: async () => { throw new Error('Le fournisseur d’authentification n’est pas disponible.'); },
  register: async () => { throw new Error('Le fournisseur d’authentification n’est pas disponible.'); },
  logout: () => {},
});
