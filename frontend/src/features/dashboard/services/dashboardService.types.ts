import type { DashboardStats } from '../types/dashboardStats';

export interface DashboardService {
  getStats(): Promise<DashboardStats>;
}
