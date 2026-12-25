import { axiosInstance } from '@/services/axiosInstance';
import { DEFAULT_CURRENCY, type Currency } from '@/shared/domain/currency';
import type { DashboardStats } from '../types/dashboardStats';
import type { DashboardService } from './dashboardService.types';

// This response mirrors only fields currently documented in the OpenAPI proposal.
interface DashboardApiResponse {
  totalMembers: number;
  activeSubscriptions: number;
  monthlyRevenue: number;
  currency?: Currency;
  todayCheckIns: number;
  upcomingSessions?: number;
}

export const apiDashboardService: DashboardService = {
  async getStats() {
    const response = await axiosInstance.get<DashboardApiResponse>('/v1/dashboard/stats');
    const data = response.data;
    const stats: DashboardStats = {
      totalMembers: data.totalMembers,
      activeSubscriptions: data.activeSubscriptions,
      monthlyRevenue: data.monthlyRevenue,
      currency: data.currency ?? DEFAULT_CURRENCY,
      attendance: { todayCheckIns: data.todayCheckIns },
    };

    if (data.upcomingSessions !== undefined) {
      stats.upcomingClasses = data.upcomingSessions;
    }

    return stats;
  },
};
