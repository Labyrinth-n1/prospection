/**
 * ReminderActions Component
 * Provides action buttons for reminder management:
 * - Mark as Done: Marks an active reminder as completed
 * - Reactivate: Reactivates a completed reminder
 */

import { Button } from '@/components/ui/button';
import { CheckCircle, RotateCcw, Loader2, Trash2 } from 'lucide-react';
import {
  useMarkReminderDone,
  useReactivateReminder,
  useDeleteReminder,
} from '@/presentation/hooks/use-reminders';
import { Reminder } from '@/domain/entities/reminder.entity';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

interface ReminderActionsProps {
  reminder: Reminder;
  showDelete?: boolean;
}

/**
 * ReminderActions Component
 * Provides action buttons for reminder completion workflow
 */
export function ReminderActions({ reminder, showDelete = true }: ReminderActionsProps) {
  const markAsDone = useMarkReminderDone();
  const reactivate = useReactivateReminder();
  const deleteReminder = useDeleteReminder();

  /**
   * Marks the reminder as completed
   * Updates the is_done field to true and sets done_at timestamp
   */
  const handleMarkAsDone = async () => {
    try {
      await markAsDone.mutateAsync(reminder.id);
      // Success toast is handled by the hook
    } catch (error) {
      // Error is handled by the hook
      console.error('Failed to mark reminder as done:', error);
    }
  };

  /**
   * Reactivates a completed reminder
   * Updates the is_done field to false and clears done_at timestamp
   */
  const handleReactivate = async () => {
    try {
      await reactivate.mutateAsync(reminder.id);
      // Success toast is handled by the hook
    } catch (error) {
      // Error is handled by the hook
      console.error('Failed to reactivate reminder:', error);
    }
  };

  /**
   * Deletes the reminder
   */
  const handleDelete = async () => {
    try {
      await deleteReminder.mutateAsync(reminder.id);
      // Success toast is handled by the hook
    } catch (error) {
      // Error is handled by the hook
      console.error('Failed to delete reminder:', error);
    }
  };

  return (
    <div className="flex items-center gap-2">
      {/* Mark as Done button - only show if not completed */}
      {!reminder.is_done && (
        <Button
          variant="outline"
          size="sm"
          onClick={handleMarkAsDone}
          disabled={markAsDone.isPending}
          title="Marquer ce rappel comme terminé"
        >
          {markAsDone.isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <CheckCircle className="size-4" />
          )}
          Marquer comme terminé
        </Button>
      )}

      {/* Reactivate button - only show if completed */}
      {reminder.is_done && (
        <Button
          variant="outline"
          size="sm"
          onClick={handleReactivate}
          disabled={reactivate.isPending}
          title="Réactiver ce rappel"
        >
          {reactivate.isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <RotateCcw className="size-4" />
          )}
          Réactiver
        </Button>
      )}

      {/* Delete button with confirmation */}
      {showDelete && (
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              title="Supprimer ce rappel"
              disabled={deleteReminder.isPending}
            >
              {deleteReminder.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Trash2 className="size-4" />
              )}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
              <AlertDialogDescription>
                Êtes-vous sûr de vouloir supprimer ce rappel ? Cette action est irréversible.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Annuler</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDelete}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Supprimer
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );
}
