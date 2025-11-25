/**
 * VisitsChart Component
 * Displays visits over time using a line chart
 */

import { useDashboardCharts } from '@/presentation/hooks/use-dashboard'
import { cn } from '@/lib/utils'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

interface VisitsChartProps {
  className?: string
  period?: 'week' | 'month' | 'quarter' | 'year'
}

export const VisitsChart = ({ className, period = 'month' }: VisitsChartProps) => {
  const { data: chartData, isLoading, error } = useDashboardCharts({ period })

  if (isLoading) {
    return (
      <div
        className={cn(
          'rounded-lg border border-gray-200 bg-white p-6 shadow-sm',
          className
        )}
      >
        <h3 className="mb-4 text-lg font-semibold text-gray-900">Visits Over Time</h3>
        <div className="flex items-center justify-center h-80">
          <div className="animate-pulse text-gray-400">Loading chart...</div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div
        className={cn(
          'rounded-lg border border-gray-200 bg-white p-6 shadow-sm',
          className
        )}
      >
        <h3 className="mb-4 text-lg font-semibold text-gray-900">Visits Over Time</h3>
        <div className="flex items-center justify-center h-80">
          <p className="text-sm text-red-600">Failed to load chart data</p>
        </div>
      </div>
    )
  }

  if (!chartData || !chartData.visits_timeline || chartData.visits_timeline.length === 0) {
    return (
      <div
        className={cn(
          'rounded-lg border border-gray-200 bg-white p-6 shadow-sm',
          className
        )}
      >
        <h3 className="mb-4 text-lg font-semibold text-gray-900">Visits Over Time</h3>
        <div className="flex items-center justify-center h-80">
          <p className="text-sm text-gray-500">No data available</p>
        </div>
      </div>
    )
  }

  return (
    <div
      className={cn(
        'rounded-lg border border-gray-200 bg-white p-6 shadow-sm',
        className
      )}
    >
      <h3 className="mb-4 text-lg font-semibold text-gray-900">Visits Over Time</h3>
      <ResponsiveContainer width="100%" height={320}>
        <LineChart
          data={chartData.visits_timeline}
          margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            dataKey="date"
            stroke="#6b7280"
            style={{ fontSize: '12px' }}
          />
          <YAxis
            stroke="#6b7280"
            style={{ fontSize: '12px' }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#fff',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              fontSize: '12px',
            }}
          />
          <Legend
            wrapperStyle={{ fontSize: '12px' }}
          />
          <Line
            type="monotone"
            dataKey="planned"
            stroke="#3b82f6"
            strokeWidth={2}
            name="Planned"
            dot={{ fill: '#3b82f6', r: 4 }}
            activeDot={{ r: 6 }}
          />
          <Line
            type="monotone"
            dataKey="completed"
            stroke="#10b981"
            strokeWidth={2}
            name="Completed"
            dot={{ fill: '#10b981', r: 4 }}
            activeDot={{ r: 6 }}
          />
          <Line
            type="monotone"
            dataKey="cancelled"
            stroke="#ef4444"
            strokeWidth={2}
            name="Cancelled"
            dot={{ fill: '#ef4444', r: 4 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
