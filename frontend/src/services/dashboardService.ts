import client from '../api/client';
import type { ApiResponse, DashboardData } from '../types';
export const dashboardService = {
  get: async () => (await client.get<ApiResponse<DashboardData>>('/dashboard/stats')).data.data,
};
