import { mockUsers, type MockUser } from '../mocks/users';
import { dataMode } from '@/shared/config/dataMode';
import { insertMockRecord } from '@/shared/mocks/mockDomainStore';

const passwords = new Map<string, string>(mockUsers.map((user) => [user.email, 'GymFlow2026!']));

export const mockAuthService = {
  listPreviewUsers(): MockUser[] {
    return dataMode === 'mock' ? mockUsers.map((user) => ({ ...user })) : [];
  },

  getPreviewUser(userId: string): MockUser {
    if (dataMode !== 'mock') throw new Error('La prévisualisation des rôles est disponible en mode Mock.');
    const user = mockUsers.find((candidate) => candidate.id === userId);
    if (!user) throw new Error('Utilisateur de démonstration introuvable.');
    return { ...user };
  },
  async login(email: string, password: string): Promise<MockUser> {
    if (dataMode !== 'mock') throw new Error('La connexion API attend la validation du contrat Spring Security.');
    const normalized = email.trim().toLowerCase();
    const user = mockUsers.find((candidate) => candidate.email.toLowerCase() === normalized);
    if (!user || passwords.get(normalized) !== password) throw new Error('Adresse e-mail ou mot de passe incorrect.');
    return { ...user };
  },
  async register(input: { name: string; email: string; password: string }): Promise<MockUser> {
    if (dataMode !== 'mock') throw new Error('L’inscription API attend la validation du contrat Backend.');
    const email = input.email.trim().toLowerCase();
    if (mockUsers.some((user) => user.email.toLowerCase() === email)) throw new Error('Cette adresse e-mail possède déjà un compte.');
    const user: MockUser = { id: `mock-member-${crypto.randomUUID()}`, name: input.name.trim(), email, role: 'ADHERENT' };
    insertMockRecord('users', user);
    mockUsers.push(user);
    passwords.set(email, input.password);
    return { ...user };
  },
};
