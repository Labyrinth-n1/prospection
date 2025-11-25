/**
 * DueRemindersWidget Component
 * Displays reminders that are due today
 */

import { useDueReminders } from '@/presentation/hooks/use-reminders'
import { formatDistanceToNow } from 'date-fns'
import { cn } from '@/lib/utils'
import { RiBellLine, RiCheckLine } from '@remixicon/react'
import { useMarkReminderDone } from '@/presentation/hooks/use-reminders'
import { toast } from 'sonner'

interface DueRemindersWidgetProps {
  className?: string
}

export const DueRemindersWidget = ({ className }: DueRemindersWidgetProps) => {
  const { data: reminders = [], isLoading, error } = useDueReminders()
  const markAsDone = useMarkReminderDone()

  const handleMarkDone = async (id: number) => {
    try {
      await markAsDone.mutateAsync(id)
      toast.success('Reminder marked as done')
    } catch (error) {
      toast.error('Failed to mark reminder as done')
    }
  }

  if (isLoading) {
    return (
      <div
        className={cn(
          'rounded-lg border border-gray-200 bg-white p-6 shadow-sm',
          className
        )}
      >
        <h3 className="mb-4 text-lg font-semibold text-gray-900">Due Reminders</h3>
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
        <h3 className="mb-4 text-lg font-semibold text-gray-900">Due Reminders</h3>
        <p className="text-sm text-red-600">Failed to load reminders</p>
      </div>
    )
  }

  if (reminders.length === 0) {
    return (
      <div
        className={cn(
          'rounded-lg border border-gray-200 bg-white p-6 shadow-sm',
          className
        )}
      >
        <h3 className="mb-4 text-lg font-semibold text-gray-900">Due Reminders</h3>
        <div className="flex flex-col items-center justify-center py-8">
          <RiBellLine className="h-12 w-12 text-gray-300 mb-2" />
          <p className="text-sm text-gray-500">No reminders due today</p>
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
        <h3 className="text-lg font-semibold text-gray-900">Due Reminders</h3>
        <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-800">
          {reminders.length}
        </span>
      </div>
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {reminders.map((reminder) => (
          <div
            key={reminder.id}
            className="flex items-start gap-3 rounded-lg border border-gray-200 p-3 hover:bg-gray-50 transition-colors"
          >
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900">{reminder.title}</p>
              {reminder.description && (
                <p className="mt-1 text-sm text-gray-600 line-clamp-2">
                  {reminder.description}
                </p>
              )}
              <p className="mt-1 text-xs text-gray-500">
                Due {formatDistanceToNow(new Date(reminder.remind_at), { addSuffix: true })}
              </p>
            </div>
            <button
              onClick={() => handleMarkDone(reminder.id)}
              disabled={markAsDone.isPending}
              className="flex-shrink-0 rounded-full p-1.5 text-gray-400 hover:bg-green-100 hover:text-green-600 transition-colors disabled:opacity-50"
              title="Mark as done"
            >
              <RiCheckLine className="h-5 w-5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
