import type { Currency } from '@/shared/domain/currency';

export interface MonthlyRevenuePoint {
  month: string;
  label: string;
  amount: number;
  currency: Currency;
}

export interface MemberGrowthPoint {
  month: string;
  label: string;
  newMembers: number;
  totalMembers: number;
}

export interface ReservationStatistics {
  total: number;
  booked: number;
  waitlisted: number;
  cancelled: number;
  checkedIn: number;
  noShow: number;
}

/** Optional series are supplied by Mock; the current API contract does not define them. */
export interface DashboardStats {
  totalMembers: number;
  activeMembers?: number;
  activeSubscriptions: number;
  monthlyRevenue: number;
  currency: Currency;
  pendingPayments?: number;
  attendance?: {
    todayCheckIns: number;
    monthToDateCheckIns?: number;
  };
  upcomingClasses?: number;
  reservations?: ReservationStatistics;
  monthlyRevenueChart?: MonthlyRevenuePoint[];
  memberGrowthChart?: MemberGrowthPoint[];
}
