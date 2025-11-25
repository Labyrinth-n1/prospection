/**
 * ClientsChart Component
 * Displays client distribution by status using a pie chart
 */

import { useDashboardCharts } from '@/presentation/hooks/use-dashboard'
import { cn } from '@/lib/utils'
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from 'recharts'

interface ClientsChartProps {
  className?: string
  period?: 'week' | 'month' | 'quarter' | 'year'
}

const COLORS = {
  PROSPECT: '#3b82f6', // blue
  ACTIVE: '#10b981', // green
  INACTIVE: '#6b7280', // gray
  LOST: '#ef4444', // red
}

const STATUS_LABELS = {
  PROSPECT: 'Prospects',
  ACTIVE: 'Actifs',
  INACTIVE: 'Inactifs',
  LOST: 'Perdus',
}

export const ClientsChart = ({ className, period = 'month' }: ClientsChartProps) => {
  const { data: chartData, isLoading, error } = useDashboardCharts({ period })

  if (isLoading) {
    return (
      <div
        className={cn(
          'rounded-lg border border-gray-200 bg-white p-6 shadow-sm',
          className
        )}
      >
        <h3 className="mb-4 text-lg font-semibold text-gray-900">Client Distribution</h3>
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
        <h3 className="mb-4 text-lg font-semibold text-gray-900">Client Distribution</h3>
        <div className="flex items-center justify-center h-80">
          <p className="text-sm text-red-600">Failed to load chart data</p>
        </div>
      </div>
    )
  }

  if (!chartData || !chartData.clients_by_status) {
    return (
      <div
        className={cn(
          'rounded-lg border border-gray-200 bg-white p-6 shadow-sm',
          className
        )}
      >
        <h3 className="mb-4 text-lg font-semibold text-gray-900">Client Distribution</h3>
        <div className="flex items-center justify-center h-80">
          <p className="text-sm text-gray-500">No data available</p>
        </div>
      </div>
    )
  }

  // Transform data for pie chart
  const pieData = Object.entries(chartData.clients_by_status).map(([status, count]) => ({
    name: STATUS_LABELS[status as keyof typeof STATUS_LABELS] || status,
    value: count,
    status,
  }))

  // Filter out zero values
  const filteredData = pieData.filter((item) => item.value > 0)

  if (filteredData.length === 0) {
    return (
      <div
        className={cn(
          'rounded-lg border border-gray-200 bg-white p-6 shadow-sm',
          className
        )}
      >
        <h3 className="mb-4 text-lg font-semibold text-gray-900">Client Distribution</h3>
        <div className="flex items-center justify-center h-80">
          <p className="text-sm text-gray-500">No clients to display</p>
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
      <h3 className="mb-4 text-lg font-semibold text-gray-900">Client Distribution</h3>
      <ResponsiveContainer width="100%" height={320}>
        <PieChart>
          <Pie
            data={filteredData}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
            outerRadius={100}
            fill="#8884d8"
            dataKey="value"
          >
            {filteredData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[entry.status as keyof typeof COLORS] || '#6b7280'}
              />
            ))}
          </Pie>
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
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
