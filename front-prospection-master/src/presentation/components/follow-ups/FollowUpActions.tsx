import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { CheckCircle, Plus, Loader2 } from 'lucide-react';
import { useUpdateFollowUp } from '@/presentation/hooks/use-follow-ups';
import { FollowUp } from '@/domain/entities/follow-up.entity';
import { FollowUpFormModal } from './FollowUpFormModal';

interface FollowUpActionsProps {
  followUp: FollowUp;
  showCreateNext?: boolean;
}

/**
 * FollowUpActions Component
 * Provides action buttons for follow-up completion workflow:
 * - Mark as Done: Marks an incomplete follow-up as completed
 * - Create Next Action: Opens modal to create a follow-up action after completion
 */
export function FollowUpActions({ followUp, showCreateNext = true }: FollowUpActionsProps) {
  const [isCreatingNext, setIsCreatingNext] = useState(false);
  const updateFollowUp = useUpdateFollowUp();

  /**
   * Marks the follow-up as completed
   * Updates the is_completed field to true
   */
  const handleMarkAsDone = async () => {
    try {
      await updateFollowUp.mutateAsync({
        id: followUp.id,
        data: {
          is_completed: true,
        },
      });
      // Success toast is handled by the hook
    } catch (error) {
      // Error is handled by the hook
      console.error('Failed to mark follow-up as done:', error);
    }
  };

  return (
    <div className="flex items-center gap-2">
      {/* Mark as Done button - only show if not completed */}
      {!followUp.is_completed && (
        <Button
          variant="outline"
          size="sm"
          onClick={handleMarkAsDone}
          disabled={updateFollowUp.isPending}
          title="Marquer cette action comme terminée"
        >
          {updateFollowUp.isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <CheckCircle className="size-4" />
          )}
          Marquer comme terminée
        </Button>
      )}

      {/* Create Next Action button - show after completion if enabled */}
      {showCreateNext && followUp.is_completed && (
        <Button
          variant="primary"
          size="sm"
          onClick={() => setIsCreatingNext(true)}
          title="Créer une nouvelle action de suivi pour ce client"
        >
          <Plus className="size-4" />
          Créer action suivante
        </Button>
      )}

      {/* Modal for creating next action */}
      {isCreatingNext && (
        <FollowUpFormModal
          open={isCreatingNext}
          onOpenChange={setIsCreatingNext}
          mode="create"
          defaultClientId={followUp.client_id}
          defaultVisitId={followUp.visit_id || undefined}
        />
      )}
    </div>
  );
}
