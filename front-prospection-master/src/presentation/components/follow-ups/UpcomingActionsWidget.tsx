/**
 * UpcomingActionsWidget Component
 * Displays upcoming follow-up actions with future due dates
 * Can be used in dashboard and follow-ups page
 */

import { useUpcomingActions } from '@/presentation/hooks/use-follow-ups'
import { formatDistanceToNow } from 'date-fns'
import { fr } from 'date-fns/locale'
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
      return 'Appel'
    case 'email':
      return 'Email'
    case 'visit':
      return 'Visite'
    case 'meeting':
      return 'Réunion'
    default:
      return 'Autre'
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
        <h3 className="mb-4 text-lg font-semibold text-gray-900">Actions à venir</h3>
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
        <h3 className="mb-4 text-lg font-semibold text-gray-900">Actions à venir</h3>
        <p className="text-sm text-red-600">Impossible de charger les actions à venir</p>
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
        <h3 className="mb-4 text-lg font-semibold text-gray-900">Actions à venir</h3>
        <div className="flex flex-col items-center justify-center py-8">
          <RiCalendarLine className="h-12 w-12 text-gray-300 mb-2" />
          <p className="text-sm text-gray-500">Aucune action à venir</p>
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
        <h3 className="text-lg font-semibold text-gray-900">Actions à venir</h3>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800">
            {actions.length}
          </span>
          {showViewAll && (
            <Link
              to="/follow-ups"
              className="text-sm font-medium text-blue-600 hover:text-blue-700"
            >
              Voir tout
            </Link>
          )}
        </div>
      </div>
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {actions.map((action) => {
          const isOverdue = action.next_action?.date && new Date(action.next_action.date) < new Date();
          const actionTypeCode = action.action_type?.code || 'other';
          
          return (
            <Link
              key={action.id}
              to={`/follow-ups?highlight=${action.id}`}
              className="flex items-start gap-3 rounded-lg border border-gray-200 p-3 hover:bg-gray-50 hover:border-gray-300 transition-all cursor-pointer group"
            >
              <div
                className={cn(
                  'flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full transition-transform group-hover:scale-110',
                  getActionColor(actionTypeCode)
                )}
              >
                {getActionIcon(actionTypeCode)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-semibold text-gray-700 uppercase tracking-wide">
                    {action.action_type?.label || getActionLabel(actionTypeCode)}
                  </span>
                  {isOverdue && (
                    <span className="inline-flex items-center rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                      ⚠️ En retard
                    </span>
                  )}
                </div>
                
                {/* Entity Info */}
                {action.followupable?.data?.name && (
                  <p className="text-sm font-medium text-gray-900 mb-1">
                    {action.followupable.data.name}
                  </p>
                )}
                
                {/* Notes */}
                <p className="text-sm text-gray-600 line-clamp-2 mb-2">{action.notes}</p>
                
                {/* Date and Creator Info */}
                <div className="flex items-center gap-3 text-xs text-gray-500">
                  {action.next_action?.date && (
                    <div className="flex items-center gap-1">
                      <RiCalendarLine className="h-3 w-3" />
                      <span className={isOverdue ? 'text-red-600 font-medium' : ''}>
                        {formatDistanceToNow(new Date(action.next_action.date), { 
                          addSuffix: true, 
                          locale: fr 
                        })}
                      </span>
                    </div>
                  )}
                  {action.created_by?.name && (
                    <>
                      <span className="text-gray-300">•</span>
                      <span>Par {action.created_by.name}</span>
                    </>
                  )}
                </div>
              </div>
              
              {/* Arrow indicator */}
              <div className="flex items-center text-gray-400 group-hover:text-gray-600 transition-colors">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  )
}
