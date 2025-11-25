import { FollowUp } from '@/domain/entities/follow-up.entity';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, CheckCircle, Clock, User, Building2, MapPin, Edit, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { FollowUpFormModal } from './FollowUpFormModal';
import { useDeleteFollowUp, useMarkFollowUpComplete } from '@/presentation/hooks/use-follow-ups';
import { useCan } from '@/presentation/hooks/use-can';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface FollowUpDetailModalProps {
  followUp: FollowUp | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function FollowUpDetailModal({ followUp, open, onOpenChange }: FollowUpDetailModalProps) {
  const can = useCan();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const deleteFollowUp = useDeleteFollowUp();
  const markComplete = useMarkFollowUpComplete();

  if (!followUp) return null;

  const handleDelete = async () => {
    try {
      await deleteFollowUp.mutateAsync(followUp.id);
      setIsDeleteDialogOpen(false);
      onOpenChange(false);
    } catch (error) {
      console.error('Error deleting follow-up:', error);
    }
  };

  const handleMarkComplete = async () => {
    try {
      await markComplete.mutateAsync({ id: followUp.id, data: {} });
      // Wait a bit for cache invalidation to complete, then close modal
      setTimeout(() => {
        onOpenChange(false);
      }, 300);
    } catch (error) {
      console.error('Error marking follow-up as complete:', error);
    }
  };

  // Extract client info from followupable
  const getClientInfo = () => {
    if (followUp.followupable.type === 'client') {
      return followUp.followupable.data;
    } else if (followUp.followupable.type === 'visit' && followUp.followupable.data.client) {
      return followUp.followupable.data.client;
    } else if (followUp.followupable.type === 'contract' && followUp.followupable.data.client) {
      return followUp.followupable.data.client;
    }
    return null;
  };

  const client = getClientInfo();
  const actionTypeLabel = followUp.action_type.label || followUp.action_type.code;

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-start justify-between">
              <div>
                <DialogTitle className="text-2xl mb-2">Détails de l'action de suivi</DialogTitle>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-sm font-normal">
                    {actionTypeLabel}
                  </Badge>
                  {followUp.next_action ? (
                    followUp.next_action.is_due ? (
                      <Badge variant="destructive" className="text-sm">
                        <Clock className="size-3 mr-1" />
                        En retard
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="text-sm">
                        <Clock className="size-3 mr-1" />
                        Planifié
                      </Badge>
                    )
                  ) : (
                    <Badge variant="success" className="text-sm">
                      <CheckCircle className="size-3 mr-1" />
                      Terminé
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </DialogHeader>

          <div className="space-y-4">
            {/* Main Info Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Client Info */}
              {client && (
                <div className="p-4 bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-950/30 dark:to-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                  <div className="flex items-center gap-2 mb-2">
                    <Building2 className="size-5 text-blue-600 dark:text-blue-400" />
                    <h3 className="text-sm font-semibold text-blue-900 dark:text-blue-100">Client</h3>
                  </div>
                  <p className="font-medium text-lg">{client.name}</p>
                </div>
              )}

              {/* Followupable Info */}
              <div className="p-4 bg-gradient-to-br from-purple-50 to-purple-100/50 dark:from-purple-950/30 dark:to-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
                <div className="flex items-center gap-2 mb-2">
                  {followUp.followupable.type === 'visit' ? (
                    <MapPin className="size-5 text-purple-600 dark:text-purple-400" />
                  ) : (
                    <Building2 className="size-5 text-purple-600 dark:text-purple-400" />
                  )}
                  <h3 className="text-sm font-semibold text-purple-900 dark:text-purple-100">
                    {followUp.followupable.type === 'visit' ? 'Visite associée' :
                     followUp.followupable.type === 'contract' ? 'Contrat associé' : 'Lié à'}
                  </h3>
                </div>
                {followUp.followupable.type === 'visit' && (
                  <>
                    <p className="font-medium">{followUp.followupable.data.reason || 'Visite'}</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      {new Date(followUp.followupable.data.scheduled_at).toLocaleDateString('fr-FR', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                  </>
                )}
                {followUp.followupable.type === 'contract' && (
                  <>
                    <p className="font-medium">{followUp.followupable.data.contract_number}</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      {followUp.followupable.data.product?.name}
                    </p>
                  </>
                )}
              </div>
            </div>

            {/* Next Action */}
            {followUp.next_action && (
              <div className="p-4 bg-gradient-to-br from-orange-50 to-orange-100/50 dark:from-orange-950/30 dark:to-orange-900/20 rounded-lg border border-orange-200 dark:border-orange-800">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Calendar className="size-5 text-orange-600 dark:text-orange-400" />
                    <h3 className="text-sm font-semibold text-orange-900 dark:text-orange-100">Prochaine action</h3>
                  </div>
                  {followUp.next_action.is_due && (
                    <Badge variant="destructive" className="text-xs">⚠️ En retard</Badge>
                  )}
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="font-normal">{followUp.next_action.type.label}</Badge>
                  </div>
                  <p className="text-sm font-medium">
                    📅 {new Date(followUp.next_action.date).toLocaleDateString('fr-FR', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
              </div>
            )}

            {/* Notes */}
            <div className="p-4 bg-muted/30 rounded-lg border border-border">
              <div className="flex items-center gap-2 mb-3">
                <svg className="size-5 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <h3 className="text-sm font-semibold">Notes</h3>
              </div>
              <p className="text-sm whitespace-pre-wrap leading-relaxed">{followUp.notes || 'Aucune note'}</p>
            </div>

            {/* Metadata */}
            <div className="flex items-center gap-4 p-3 bg-muted/50 rounded-lg text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <User className="size-4" />
                <span><strong>Créé par:</strong> {followUp.created_by.name}</span>
              </div>
              <div className="h-4 w-px bg-border" />
              <div className="flex items-center gap-2">
                <Clock className="size-4" />
                <span>
                  <strong>Le:</strong> {new Date(followUp.created_at).toLocaleDateString('fr-FR', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between gap-3 pt-2">
              <div className="flex gap-2">
                {can.editFollowUp && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setIsEditModalOpen(true);
                      onOpenChange(false);
                    }}
                  >
                    <Edit className="size-4 mr-2" />
                    Modifier
                  </Button>
                )}
                {can.deleteFollowUp && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsDeleteDialogOpen(true)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="size-4 mr-2" />
                    Supprimer
                  </Button>
                )}
              </div>
              {followUp.next_action && can.editFollowUp && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleMarkComplete}
                  disabled={markComplete.isPending}
                  className="ml-auto"
                >
                  <CheckCircle className="size-4 mr-2" />
                  {markComplete.isPending ? 'Traitement...' : 'Marquer comme terminé'}
                </Button>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Modal */}
      <FollowUpFormModal
        open={isEditModalOpen}
        onOpenChange={setIsEditModalOpen}
        mode="edit"
        followUp={followUp}
      />

      {/* Delete Confirmation */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer ce suivi ? Cette action est irréversible.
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
    </>
  );
}
