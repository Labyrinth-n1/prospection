/**
 * Dashboard Types
 * Type definitions for dashboard-related API requests and responses
 */

/**
 * Chart Period
 * Time period for chart data aggregation
 */
export type ChartPeriod = 'week' | 'month' | 'quarter' | 'year'

/**
 * Chart Parameters
 * Query parameters for chart data requests
 */
export interface ChartParams {
  period?: ChartPeriod
}

/**
 * Chart Data Point
 * Generic data point for timeline charts
 */
export interface ChartDataPoint {
  [key: string]: number | string
}

/**
 * Status Distribution
 * Distribution of items by status
 */
export interface StatusDistribution {
  [status: string]: number
}

/**
 * Chart Data
 * Aggregated chart data for dashboard visualizations
 */
export interface ChartData {
  visits_by_status: StatusDistribution
  clients_by_status: StatusDistribution
  visits_timeline: ChartDataPoint[]
  follow_ups_timeline: ChartDataPoint[]
}

/**
 * Chart Response
 * API response wrapper for chart data
 */
export interface ChartResponse {
  success: boolean
  data: ChartData
}
