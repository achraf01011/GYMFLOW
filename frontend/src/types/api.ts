export type AppRole = 'ADMIN' | 'COACH' | 'ADHERENT';

export interface User {
  id: number;
  email: string;
  role: AppRole;
}

export type { DashboardStats } from '@/features/dashboard/types/dashboardStats';

export type { Member } from '@/features/members/types/member';
