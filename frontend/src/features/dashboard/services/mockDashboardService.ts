import { calculateMockDashboardStats } from './dashboardStatsCalculator';
import type { DashboardService } from './dashboardService.types';

export const mockDashboardService: DashboardService = {
  async getStats() {
    return calculateMockDashboardStats();
  },
};
