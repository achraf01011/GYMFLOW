import type { Subscription } from '../types/subscription';

export const mockSubscriptions: Subscription[] = [
  { id: 'subscription-demo-001', memberId: 'member-demo-1001', planId: 'plan-annual-001', startDate: '2026-01-15', endDate: '2027-01-14', status: 'ACTIVE' },
  { id: 'subscription-demo-002', memberId: 'member-demo-1003', planId: 'plan-quarterly-001', startDate: '2026-11-08', endDate: '2027-02-05', status: 'ACTIVE' },
  { id: 'subscription-demo-003', memberId: 'member-demo-1005', planId: 'plan-monthly-001', startDate: '2026-12-01', endDate: '2026-12-30', status: 'ACTIVE' },
  { id: 'subscription-demo-004', memberId: 'member-demo-1007', planId: 'plan-annual-001', startDate: '2026-05-22', endDate: '2027-05-21', status: 'ACTIVE' },
  { id: 'subscription-demo-005', memberId: 'member-demo-1008', planId: 'plan-semester-001', startDate: '2026-08-01', endDate: '2027-01-27', status: 'ACTIVE' },
  { id: 'subscription-demo-006', memberId: 'member-demo-1010', planId: 'plan-quarterly-001', startDate: '2026-11-18', endDate: '2027-02-15', status: 'ACTIVE' },
  { id: 'subscription-demo-007', memberId: 'member-demo-1002', planId: 'plan-monthly-001', startDate: '2026-12-12', endDate: '2027-01-10', status: 'PENDING' },
  { id: 'subscription-demo-008', memberId: 'member-demo-1006', planId: 'plan-quarterly-001', startDate: '2026-12-14', endDate: '2027-03-13', status: 'PENDING' },
  { id: 'subscription-demo-009', memberId: 'member-demo-1004', planId: 'plan-annual-001', startDate: '2024-12-20', endDate: '2025-12-19', status: 'EXPIRED' },
  { id: 'subscription-demo-010', memberId: 'member-demo-1009', planId: 'plan-quarterly-001', startDate: '2025-07-01', endDate: '2025-09-28', status: 'EXPIRED' },
];
