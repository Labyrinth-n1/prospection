/**
 * Dashboard Hooks
 * React Query hooks for dashboard data operations
 */

import { useQuery, UseQueryResult } from '@tanstack/react-query';
import { dashboardService } from '@/infrastructure/api/services/dashboard.service';
import { DashboardData } from '@/domain/entities/dashboard.entity';
import { ChartParams, ChartData } from '@/domain/types/dashboard.types';

/**
 * Hook for fetching dashboard data
 * Includes client, visit, follow-up, and reminder statistics along with recent activities
 * @returns Query hook with dashboard data
 */
export const useDashboard = (): UseQueryResult<DashboardData, Error> => {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: () => dashboardService.getDashboard(),
    staleTime: 2 * 60 * 1000, // 2 minutes
    refetchInterval: 5 * 60 * 1000, // Refetch every 5 minutes to keep dashboard fresh
  });
};

/**
 * Hook for fetching dashboard chart data
 * @param params - Optional query parameters for chart data (e.g., period)
 * @returns Query hook with chart data for visualizations
 */
export const useDashboardCharts = (params?: ChartParams): UseQueryResult<ChartData, Error> => {
  return useQuery({
    queryKey: ['dashboard', 'charts', params],
    queryFn: () => dashboardService.getCharts(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};
