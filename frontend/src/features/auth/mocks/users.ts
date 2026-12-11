import type { AppRole } from '@/contexts/AuthContextDefinition';

export interface MockUser {
  id: string;
  name: string;
  email: string;
  role: AppRole;
  linkedEntityId?: string;
}

// Fictional identities for local UI development only; no credentials or storage.
export const mockUsers: MockUser[] = [
  { id: 'mock-admin-001', name: 'Admin Démo', email: 'admin@example.test', role: 'ADMIN' },
  { id: 'mock-coach-001', name: 'Coach Démo', email: 'coach@example.test', role: 'COACH', linkedEntityId: 'coach-demo-001' },
  { id: 'mock-coach-002', name: 'Inès Coach', email: 'ines.coach@example.test', role: 'COACH', linkedEntityId: 'coach-demo-002' },
  { id: 'mock-coach-003', name: 'Karim Coach', email: 'karim.coach@example.test', role: 'COACH', linkedEntityId: 'coach-demo-003' },
  { id: 'mock-member-1001', name: 'Sara El Amrani', email: 'sara.elamrani@example.test', role: 'ADHERENT', linkedEntityId: 'member-demo-1001' },
  { id: 'mock-member-1002', name: 'Yassine Bennani', email: 'yassine.bennani@example.test', role: 'ADHERENT', linkedEntityId: 'member-demo-1002' },
  { id: 'mock-member-1003', name: 'Nadia Alaoui', email: 'nadia.alaoui@example.test', role: 'ADHERENT', linkedEntityId: 'member-demo-1003' },
  { id: 'mock-member-1004', name: 'Omar Idrissi', email: 'omar.idrissi@example.test', role: 'ADHERENT', linkedEntityId: 'member-demo-1004' },
  { id: 'mock-member-1005', name: 'Imane Berrada', email: 'imane.berrada@example.test', role: 'ADHERENT', linkedEntityId: 'member-demo-1005' },
  { id: 'mock-member-1006', name: 'Hamza Tazi', email: 'hamza.tazi@example.test', role: 'ADHERENT', linkedEntityId: 'member-demo-1006' },
  { id: 'mock-member-1007', name: 'Salma Fassi', email: 'salma.fassi@example.test', role: 'ADHERENT', linkedEntityId: 'member-demo-1007' },
  { id: 'mock-member-1008', name: 'Anas Chraibi', email: 'anas.chraibi@example.test', role: 'ADHERENT', linkedEntityId: 'member-demo-1008' },
  { id: 'mock-member-1009', name: 'Meryem Lahlou', email: 'meryem.lahlou@example.test', role: 'ADHERENT', linkedEntityId: 'member-demo-1009' },
  { id: 'mock-member-1010', name: 'Reda Sefrioui', email: 'reda.sefrioui@example.test', role: 'ADHERENT', linkedEntityId: 'member-demo-1010' },
];
