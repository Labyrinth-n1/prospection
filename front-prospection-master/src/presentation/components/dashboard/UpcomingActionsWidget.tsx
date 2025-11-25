/**
 * UpcomingActionsWidget Component
 * Displays upcoming follow-up actions with future due dates
 * Can be used in dashboard and follow-ups page
 */

import { useUpcomingActions } from '@/presentation/hooks/use-follow-ups'
import { formatDistanceToNow } from 'date-fns'
import { cn } from '@/lib/utils'
import {
  RiPhoneLine,
  RiMailLine,
  RiCalendarLine,
  RiTeamLine,
  RiMoreLine,
} from '@remixicon/react'
import { Link } from 'react-router-dom'

interface UpcomingActionsWidgetProps {
  className?: string
  showViewAll?: boolean
}

const getActionIcon = (actionType: string) => {
  switch (actionType) {
    case 'call':
      return <RiPhoneLine className="h-5 w-5" />
    case 'email':
      return <RiMailLine className="h-5 w-5" />
    case 'visit':
      return <RiCalendarLine className="h-5 w-5" />
    case 'meeting':
      return <RiTeamLine className="h-5 w-5" />
    default:
      return <RiMoreLine className="h-5 w-5" />
  }
}

const getActionColor = (actionType: string) => {
  switch (actionType) {
    case 'call':
      return 'bg-blue-100 text-blue-600'
    case 'email':
      return 'bg-purple-100 text-purple-600'
    case 'visit':
      return 'bg-green-100 text-green-600'
    case 'meeting':
      return 'bg-orange-100 text-orange-600'
    default:
      return 'bg-gray-100 text-gray-600'
  }
}

const getActionLabel = (actionType: string) => {
  switch (actionType) {
    case 'call':
      return 'Call'
    case 'email':
      return 'Email'
    case 'visit':
      return 'Visit'
    case 'meeting':
      return 'Meeting'
    default:
      return 'Other'
  }
}

export const UpcomingActionsWidget = ({ 
  className,
  showViewAll = false 
}: UpcomingActionsWidgetProps) => {
  const { data: actions, isLoading, error } = useUpcomingActions()

  if (isLoading) {
    return (
      <div
        className={cn(
          'rounded-lg border border-gray-200 bg-white p-6 shadow-sm',
          className
        )}
      >
        <h3 className="mb-4 text-lg font-semibold text-gray-900">Upcoming Actions</h3>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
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
        <h3 className="mb-4 text-lg font-semibold text-gray-900">Upcoming Actions</h3>
        <p className="text-sm text-red-600">Failed to load upcoming actions</p>
      </div>
    )
  }

  if (!actions || actions.length === 0) {
    return (
      <div
        className={cn(
          'rounded-lg border border-gray-200 bg-white p-6 shadow-sm',
          className
        )}
      >
        <h3 className="mb-4 text-lg font-semibold text-gray-900">Upcoming Actions</h3>
        <div className="flex flex-col items-center justify-center py-8">
          <RiCalendarLine className="h-12 w-12 text-gray-300 mb-2" />
          <p className="text-sm text-gray-500">No upcoming actions</p>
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
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Upcoming Actions</h3>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800">
            {actions.length}
          </span>
          {showViewAll && (
            <Link
              to="/follow-ups"
              className="text-sm font-medium text-blue-600 hover:text-blue-700"
            >
              View all
            </Link>
          )}
        </div>
      </div>
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {actions.map((action) => (
          <div
            key={action.id}
            className="flex items-start gap-3 rounded-lg border border-gray-200 p-3 hover:bg-gray-50 transition-colors"
          >
            <div
              className={cn(
                'flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full',
                getActionColor(action.action_type)
              )}
            >
              {getActionIcon(action.action_type)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-gray-500 uppercase">
                  {getActionLabel(action.action_type)}
                </span>
              </div>
              <p className="mt-1 text-sm text-gray-900 line-clamp-2">{action.notes}</p>
              {action.due_date && (
                <p className="mt-1 text-xs text-gray-500">
                  Due {formatDistanceToNow(new Date(action.due_date), { addSuffix: true })}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
