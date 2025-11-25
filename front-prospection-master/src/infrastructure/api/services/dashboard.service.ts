/**
 * Dashboard Service
 * Handles all dashboard-related API calls
 */

import { apiClient } from '../client'
import { DashboardData } from '@/domain/entities/dashboard.entity'
import { ChartParams, ChartData, ChartResponse } from '@/domain/types/dashboard.types'

/**
 * DashboardService
 * Service class for dashboard data operations
 */
class DashboardService {
  /**
   * Get dashboard data with statistics and recent activities
   * @returns Promise with dashboard data including client, visit, follow-up, and reminder stats
   */
  async getDashboard(): Promise<DashboardData> {
    const response = await apiClient.get<{ success: boolean; data: DashboardData }>('/v1/dashboard')
    return response.data.data
  }

  /**
   * Get chart data for dashboard visualizations
   * @param params - Query parameters for chart data (period)
   * @returns Promise with chart data for various visualizations
   */
  async getCharts(params?: ChartParams): Promise<ChartData> {
    const response = await apiClient.get<ChartResponse>('/v1/dashboard/charts', { params })
    return response.data.data
  }
}

/**
 * Singleton instance of DashboardService
 */
export const dashboardService = new DashboardService()
