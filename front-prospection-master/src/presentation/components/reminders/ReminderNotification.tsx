/**
 * ReminderNotification Component
 * Displays toast notifications for due reminders
 * Auto-displays when reminders become due
 */

import { useEffect, useRef } from 'react';
import { useDueReminders } from '@/presentation/hooks/use-reminders';
import { useAuth } from '@/infrastructure/auth/AuthContext';
import { toast } from 'sonner';
import { Reminder } from '@/domain/entities/reminder.entity';
import { RiBellLine } from '@remixicon/react';

/**
 * Hook to track which reminders have been notified
 */
const useNotifiedReminders = () => {
  const notifiedIds = useRef<Set<number>>(new Set());

  const markAsNotified = (id: number) => {
    notifiedIds.current.add(id);
  };

  const hasBeenNotified = (id: number) => {
    return notifiedIds.current.has(id);
  };

  const clearNotified = () => {
    notifiedIds.current.clear();
  };

  return { markAsNotified, hasBeenNotified, clearNotified };
};

/**
 * ReminderNotification Component
 * This component should be mounted in the app root to monitor due reminders
 */
export const ReminderNotification = () => {
  const { user } = useAuth();
  
  // Ne pas charger les rappels si l'utilisateur n'est pas connecté
  if (!user) {
    return null;
  }
  
  return <ReminderNotificationContent />;
};

/**
 * Inner component that only renders when user is authenticated
 */
const ReminderNotificationContent = () => {
  const { data: dueReminders = [] } = useDueReminders();
  const { markAsNotified, hasBeenNotified } = useNotifiedReminders();

  useEffect(() => {
    if (dueReminders.length === 0) {
      return;
    }

    // Show notification for each new due reminder
    dueReminders.forEach((reminder: Reminder) => {
      if (!hasBeenNotified(reminder.id) && !reminder.is_done) {
        showReminderNotification(reminder);
        markAsNotified(reminder.id);
      }
    });
  }, [dueReminders, hasBeenNotified, markAsNotified]);

  // This component doesn't render anything visible
  return null;
};

/**
 * Show a toast notification for a due reminder
 */
const showReminderNotification = (reminder: Reminder) => {
  toast(
    <div className="flex items-start gap-3">
      <div className="flex-shrink-0 mt-0.5">
        <RiBellLine className="h-5 w-5 text-blue-600" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-gray-900">{reminder.title}</p>
        {reminder.description && (
          <p className="mt-1 text-sm text-gray-600 line-clamp-2">{reminder.description}</p>
        )}
        {reminder.client_id && (
          <p className="mt-1 text-xs text-gray-500">Client #{reminder.client_id}</p>
        )}
        {reminder.visit_id && (
          <p className="mt-1 text-xs text-gray-500">Visite #{reminder.visit_id}</p>
        )}
      </div>
    </div>,
    {
      duration: 10000, // Show for 10 seconds
      position: 'top-right',
      className: 'bg-blue-50 border-blue-200',
    }
  );
};

/**
 * Export a function to manually trigger a reminder notification
 * Useful for testing or manual triggering
 */
export const triggerReminderNotification = (reminder: Reminder) => {
  showReminderNotification(reminder);
};
