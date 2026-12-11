import axios from 'axios';
import { axiosInstance } from '@/services/axiosInstance';
import type { AuthUser } from '@/contexts/AuthContextDefinition';
import type { AppRole, User } from '@/types/api';

export interface AuthResponse extends User {
  token: string;
}

export interface Credentials {
  email: string;
  password: string;
}

const roles: AppRole[] = ['ADMIN', 'COACH', 'ADHERENT'];

function parseUser(value: unknown): User {
  if (!value || typeof value !== 'object') throw new Error('Réponse d’authentification invalide.');
  const candidate = value as Record<string, unknown>;
  if (typeof candidate.id !== 'number' || typeof candidate.email !== 'string' || !roles.includes(candidate.role as AppRole)) {
    throw new Error('Réponse d’authentification invalide : id, email ou rôle manquant.');
  }
  return { id: candidate.id, email: candidate.email, role: candidate.role as AppRole };
}

function parseSession(value: unknown): { token: string; user: AuthUser } {
  if (!value || typeof value !== 'object') throw new Error('Réponse d’authentification invalide.');
  const candidate = value as Record<string, unknown>;
  if (typeof candidate.token !== 'string' || candidate.token.length === 0) {
    throw new Error('La réponse du serveur ne contient pas de JWT.');
  }
  return { token: candidate.token, user: parseUser(candidate) };
}

function backendError(error: unknown, fallback: string): Error {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as unknown;
    if (data && typeof data === 'object' && 'message' in data && typeof data.message === 'string') {
      const message = data.message;
      if (message === 'Invalid email or password') return new Error('Adresse e-mail ou mot de passe incorrect.');
      if (message === 'Email already registered') return new Error('Cette adresse e-mail est déjà utilisée.');
      return new Error(message);
    }
    if (!error.response) return new Error('Le serveur GYMFLOW est inaccessible. Vérifiez la connexion puis réessayez.');
    if (error.response.status === 401) return new Error('Votre session a expiré. Connectez-vous à nouveau.');
  }
  return error instanceof Error ? error : new Error(fallback);
}

export const authService = {
  async login(credentials: Credentials): Promise<{ token: string; user: AuthUser }> {
    try {
      const response = await axiosInstance.post<AuthResponse>('/auth/login', credentials);
      return parseSession(response.data);
    } catch (error) {
      throw backendError(error, 'Connexion impossible.');
    }
  },

  async register(credentials: Credentials): Promise<{ token: string; user: AuthUser }> {
    try {
      const response = await axiosInstance.post<AuthResponse>('/auth/register', credentials);
      const session = parseSession(response.data);
      if (session.user.role !== 'ADHERENT') {
        throw new Error('Le serveur n’a pas attribué le rôle ADHERENT attendu à ce nouveau compte.');
      }
      return session;
    } catch (error) {
      throw backendError(error, 'Inscription impossible.');
    }
  },

  async getCurrentUser(): Promise<AuthUser> {
    try {
      const response = await axiosInstance.get<User>('/auth/me');
      return parseUser(response.data);
    } catch (error) {
      throw backendError(error, 'Impossible de vérifier la session.');
    }
  },
};
