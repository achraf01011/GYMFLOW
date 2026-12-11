import { dataMode } from '@/shared/config/dataMode';
import { apiDashboardService } from './apiDashboardService';
import { mockDashboardService } from './mockDashboardService';

export const dashboardService = dataMode === 'mock' ? mockDashboardService : apiDashboardService;
