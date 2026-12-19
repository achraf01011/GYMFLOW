import { getMockMembersSnapshot } from '@/features/members/services/mockMembersService';
import { listMockRecords } from '@/shared/mocks/mockDomainStore';
import { DEFAULT_CURRENCY } from '@/shared/domain/currency';
import type { DashboardStats, MemberGrowthPoint, MonthlyRevenuePoint, ReservationStatistics } from '../types/dashboardStats';

function getCasablancaDateKey(date: Date): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Casablanca',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value ?? '';
  return `${part('year')}-${part('month')}-${part('day')}`;
}

function getMonthKeys(now: Date, count: number): string[] {
  const [year, month] = getCasablancaDateKey(now).slice(0, 7).split('-').map(Number);
  return Array.from({ length: count }, (_, index) => {
    const monthDate = new Date(Date.UTC(year, month - count + index, 1));
    return monthDate.toISOString().slice(0, 7);
  });
}

function getMonthLabel(monthKey: string): string {
  return new Intl.DateTimeFormat('fr-MA', { month: 'short', timeZone: 'UTC' })
    .format(new Date(`${monthKey}-01T00:00:00Z`));
}

function getReservationStatistics(): ReservationStatistics {
  const mockReservations = listMockRecords('reservations');
  return {
    total: mockReservations.length,
    booked: mockReservations.filter((item) => item.status === 'BOOKED').length,
    waitlisted: mockReservations.filter((item) => item.status === 'WAITLISTED').length,
    cancelled: mockReservations.filter((item) => item.status === 'CANCELLED').length,
    checkedIn: mockReservations.filter((item) => item.status === 'CHECKED_IN').length,
    noShow: mockReservations.filter((item) => item.status === 'NO_SHOW').length,
  };
}

function getMonthlyRevenue(monthKeys: string[]): MonthlyRevenuePoint[] {
  const mockPayments = listMockRecords('payments');
  return monthKeys.map((month) => ({
    month,
    label: getMonthLabel(month),
    amount: mockPayments
      .filter((payment) => payment.status === 'PAID' && payment.paidAt?.startsWith(month))
      .reduce((total, payment) => total + payment.amount, 0),
    currency: DEFAULT_CURRENCY,
  }));
}

function getMemberGrowth(monthKeys: string[], members: ReturnType<typeof getMockMembersSnapshot>): MemberGrowthPoint[] {
  return monthKeys.map((month) => {
    const newMembers = members.filter((member) => getCasablancaDateKey(new Date(member.createdAt)).slice(0, 7) === month).length;
    const totalMembers = members.filter((member) => getCasablancaDateKey(new Date(member.createdAt)).slice(0, 7) <= month).length;
    return { month, label: getMonthLabel(month), newMembers, totalMembers };
  });
}

export function calculateMockDashboardStats(now = new Date()): DashboardStats {
  const mockMembers = getMockMembersSnapshot();
  const mockSubscriptions = listMockRecords('subscriptions');
  const mockAccessLogs = listMockRecords('accessLogs');
  const mockUsers = listMockRecords('users');
  const mockClassSessions = listMockRecords('sessions');
  const mockPayments = listMockRecords('payments');
  const todayKey = getCasablancaDateKey(now);
  const currentMonthKey = todayKey.slice(0, 7);
  const activeSubscriptions = mockSubscriptions.filter((subscription) =>
    subscription.status === 'ACTIVE'
    && subscription.startDate <= todayKey
    && subscription.endDate >= todayKey,
  ).length;
  const monthToDateCheckIns = mockAccessLogs.filter((log) => {
    const user = mockUsers.find((candidate) => candidate.id === log.userId);
    return user?.role === 'ADHERENT'
      && log.eventType === 'ENTRY'
      && log.result === 'GRANTED'
      && log.occurredAt.slice(0, 7) === currentMonthKey
      && log.occurredAt.slice(0, 10) <= todayKey;
  }).length;
  const todayCheckIns = mockAccessLogs.filter((log) => {
    const user = mockUsers.find((candidate) => candidate.id === log.userId);
    return user?.role === 'ADHERENT'
      && log.eventType === 'ENTRY'
      && log.result === 'GRANTED'
      && log.occurredAt.slice(0, 10) === todayKey;
  }).length;
  const monthKeys = getMonthKeys(now, 6);
  const monthlyRevenueChart = getMonthlyRevenue(monthKeys);

  return {
    totalMembers: mockMembers.length,
    activeMembers: mockMembers.filter((member) => member.status === 'ACTIVE').length,
    activeSubscriptions,
    monthlyRevenue: monthlyRevenueChart.find((item) => item.month === currentMonthKey)?.amount ?? 0,
    currency: DEFAULT_CURRENCY,
    pendingPayments: mockPayments.filter((payment) => payment.status === 'PENDING').length,
    attendance: { todayCheckIns, monthToDateCheckIns },
    upcomingClasses: mockClassSessions.filter((session) =>
      session.status === 'SCHEDULED' && new Date(session.startsAt).getTime() > now.getTime(),
    ).length,
    reservations: getReservationStatistics(),
    monthlyRevenueChart,
    memberGrowthChart: getMemberGrowth(monthKeys, mockMembers),
  };
}

