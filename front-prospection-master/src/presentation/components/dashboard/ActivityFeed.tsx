/**
 * ActivityFeed Component
 * Displays a list of recent activities in the system
 */

import { Activity } from '@/domain/entities/dashboard.entity'
import { formatDistanceToNow } from 'date-fns'
import { cn } from '@/lib/utils'
import {
  RiUserLine,
  RiCalendarLine,
  RiCheckboxCircleLine,
  RiBellLine,
} from '@remixicon/react'

interface ActivityFeedProps {
  activities: Activity[]
  className?: string
}

const getActivityIcon = (type: Activity['type']) => {
  switch (type) {
    case 'client':
      return <RiUserLine className="h-5 w-5" />
    case 'visit':
      return <RiCalendarLine className="h-5 w-5" />
    case 'follow_up':
      return <RiCheckboxCircleLine className="h-5 w-5" />
    case 'reminder':
      return <RiBellLine className="h-5 w-5" />
    default:
      return <RiCheckboxCircleLine className="h-5 w-5" />
  }
}

const getActivityColor = (type: Activity['type']) => {
  switch (type) {
    case 'client':
      return 'bg-blue-100 text-blue-600'
    case 'visit':
      return 'bg-green-100 text-green-600'
    case 'follow_up':
      return 'bg-purple-100 text-purple-600'
    case 'reminder':
      return 'bg-orange-100 text-orange-600'
    default:
      return 'bg-gray-100 text-gray-600'
  }
}

export const ActivityFeed = ({ activities, className }: ActivityFeedProps) => {
  if (activities.length === 0) {
    return (
      <div
        className={cn(
          'rounded-lg border border-gray-200 bg-white p-6 shadow-sm',
          className
        )}
      >
        <h3 className="mb-4 text-lg font-semibold text-gray-900">Recent Activities</h3>
        <p className="text-center text-sm text-gray-500">No recent activities</p>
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
      <h3 className="mb-4 text-lg font-semibold text-gray-900">Recent Activities</h3>
      <div className="space-y-4">
        {activities.map((activity) => (
          <div key={activity.id} className="flex items-start gap-3">
            <div
              className={cn(
                'flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full',
                getActivityColor(activity.type)
              )}
            >
              {getActivityIcon(activity.type)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900">{activity.title}</p>
              <p className="mt-1 text-sm text-gray-600">{activity.description}</p>
              <p className="mt-1 text-xs text-gray-500">
                {formatDistanceToNow(new Date(activity.timestamp), {
                  addSuffix: true,
                })}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
