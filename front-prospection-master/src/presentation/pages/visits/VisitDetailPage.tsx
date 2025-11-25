import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useVisit } from '@/presentation/hooks/use-visits';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeft,
  User,
  Clock,
  FileText,
  Edit,
  Loader2,
} from 'lucide-react';
import { VisitStatusBadge } from '@/presentation/components/visits/VisitStatusBadge';
import { RescheduleVisitModal } from '@/presentation/components/visits/RescheduleVisitModal';
import { CancelVisitModal } from '@/presentation/components/visits/CancelVisitModal';
import { CloseVisitModal } from '@/presentation/components/visits/CloseVisitModal';
import { VisitFormModal } from '@/presentation/components/visits/VisitFormModal';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export function VisitDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isCreateMode = id === 'create';
  const visitId = isCreateMode ? 0 : parseInt(id || '0');

  const { data: visit, isLoading, isError, error } = useVisit(visitId, {
    enabled: !isCreateMode, // Don't fetch if in create mode
  });
  const client = visit?.client;
  const report = visit?.report;

  const [isEditModalOpen, setIsEditModalOpen] = useState(isCreateMode); // Open modal immediately in create mode
  const [isRescheduleModalOpen, setIsRescheduleModalOpen] = useState(false);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [isCloseModalOpen, setIsCloseModalOpen] = useState(false);

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'dd MMMM yyyy à HH:mm', { locale: fr });
    } catch {
      return dateString;
    }
  };

  const formatDateTime = (dateString: string) => {
    try {
      return format(new Date(dateString), 'dd/MM/yyyy HH:mm', { locale: fr });
    } catch {
      return dateString;
    }
  };

  // Handle create mode - show modal and redirect on close
  if (isCreateMode) {
    return (
      <div className="container mx-auto p-6">
        <VisitFormModal
          open={isEditModalOpen}
          onOpenChange={(open) => {
            setIsEditModalOpen(open);
            if (!open) {
              // Redirect to visits list when modal is closed
              navigate('/visits/calendar');
            }
          }}
          mode="create"
        />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="size-8 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  if (isError || !visit) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-destructive mb-4">
              {error?.message || 'Visite introuvable'}
            </p>
            <Button onClick={() => navigate('/visits')}>
              <ArrowLeft className="size-4" />
              Retour aux visites
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const canReschedule = visit.status === 'PLANNED';
  const canCancel = visit.status === 'PLANNED';
  const canClose = visit.status === 'PLANNED';
  const canEdit = visit.status === 'PLANNED';

  const getOutcomeConfig = (outcome: string) => {
    switch (outcome) {
      case 'POSITIVE':
        return {
          icon: '✅',
          label: 'Résultat Positif',
          color: 'text-green-600',
          bgColor: 'bg-green-50 border-green-200',
        };
      case 'NEGATIVE':
        return {
          icon: '❌',
          label: 'Résultat Négatif',
          color: 'text-red-600',
          bgColor: 'bg-red-50 border-red-200',
        };
      case 'NEUTRAL':
        return {
          icon: '⚪',
          label: 'Résultat Neutre',
          color: 'text-gray-600',
          bgColor: 'bg-gray-50 border-gray-200',
        };
      default:
        return {
          icon: '📋',
          label: 'Résultat',
          color: 'text-gray-600',
          bgColor: 'bg-gray-50 border-gray-200',
        };
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header with Actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={() => navigate('/visits')}>
            <ArrowLeft className="size-4" />
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold">Visite #{visit.id}</h1>
              <VisitStatusBadge status={visit.status} />
            </div>
            <p className="text-muted-foreground mt-1">
              {client?.name} • {formatDate(visit.scheduled_at)}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          {canEdit && (
            <Button variant="outline" onClick={() => setIsEditModalOpen(true)}>
              <Edit className="size-4" />
              Modifier
            </Button>
          )}
          {canReschedule && (
            <Button variant="outline" onClick={() => setIsRescheduleModalOpen(true)}>
              <Clock className="size-4" />
              Reprogrammer
            </Button>
          )}
          {canCancel && (
            <Button variant="destructive" onClick={() => setIsCancelModalOpen(true)}>
              Annuler
            </Button>
          )}
          {canClose && (
            <Button size="lg" onClick={() => setIsCloseModalOpen(true)}>
              <FileText className="size-4" />
              Clôturer la visite
            </Button>
          )}
        </div>
      </div>

      {/* Main Content - 2 Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Main Content (2/3) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Visit Outcome - Highlighted if closed */}
          {visit.status === 'CLOSED' && report?.outcome && (
            <Card className={`border-2 ${getOutcomeConfig(report.outcome).bgColor}`}>
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="text-4xl">{getOutcomeConfig(report.outcome).icon}</div>
                  <div className="flex-1">
                    <h2 className={`text-2xl font-bold mb-2 ${getOutcomeConfig(report.outcome).color}`}>
                      {getOutcomeConfig(report.outcome).label}
                    </h2>
                    <p className="text-muted-foreground text-sm mb-4">
                      Visite clôturée le {visit.closed_at && formatDateTime(visit.closed_at)}
                    </p>
                    {report.content && (
                      <div className="bg-white p-4 rounded border border-border">
                        <p className="text-sm font-medium text-muted-foreground mb-2">Compte-rendu</p>
                        <p className="whitespace-pre-wrap">{report.content}</p>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Cancellation Notice */}
          {visit.cancellation_reason && (
            <Card className="border-2 border-red-200 bg-red-50">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="text-4xl">🚫</div>
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold mb-2 text-red-600">Visite Annulée</h2>
                    <p className="text-muted-foreground text-sm mb-4">
                      {visit.cancelled_at && `Annulée le ${formatDateTime(visit.cancelled_at)}`}
                    </p>
                    <div className="bg-white p-4 rounded border border-red-200">
                      <p className="text-sm font-medium text-muted-foreground mb-2">Raison</p>
                      <p className="whitespace-pre-wrap">{visit.cancellation_reason}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Planned Visit - Call to Action */}
          {visit.status === 'PLANNED' && !visit.cancellation_reason && (
            <Card className="border-2 border-blue-200 bg-blue-50">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="text-4xl">📅</div>
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold mb-2 text-blue-600">Visite Planifiée</h2>
                    <p className="text-muted-foreground text-sm mb-4">
                      Cette visite est prévue pour le {formatDate(visit.scheduled_at)}
                    </p>
                    {visit.reason && (
                      <div className="bg-white p-4 rounded border border-blue-200">
                        <p className="text-sm font-medium text-muted-foreground mb-2">Motif</p>
                        <p className="whitespace-pre-wrap">{visit.reason}</p>
                      </div>
                    )}
                    <div className="mt-4 p-3 bg-white rounded border border-blue-200">
                      <p className="text-sm text-muted-foreground">
                        💡 N'oubliez pas de clôturer la visite après sa réalisation pour documenter le résultat et définir les actions de suivi.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Follow-ups - Decision Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="size-5" />
                Actions de suivi {visit.follow_ups && visit.follow_ups.length > 0 && `(${visit.follow_ups.length})`}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {visit.follow_ups && visit.follow_ups.length > 0 ? (
                <div className="space-y-3">
                  {visit.follow_ups.map((followUp: any) => (
                    <div
                      key={followUp.id}
                      className="p-4 rounded-lg border-2 border-border bg-card hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="font-semibold text-lg">
                              {followUp.action_type?.name || `Action #${followUp.action_type_id}`}
                            </p>
                            <Badge variant={followUp.status === 'COMPLETED' ? 'success' : followUp.status === 'CANCELLED' ? 'destructive' : 'secondary'}>
                              {followUp.status === 'PENDING' && 'En attente'}
                              {followUp.status === 'IN_PROGRESS' && 'En cours'}
                              {followUp.status === 'COMPLETED' && '✓ Terminé'}
                              {followUp.status === 'CANCELLED' && 'Annulé'}
                            </Badge>
                          </div>
                          {followUp.due_date && (
                            <p className="text-sm text-muted-foreground flex items-center gap-1">
                              <Clock className="size-3" />
                              Échéance: {formatDate(followUp.due_date)}
                            </p>
                          )}
                        </div>
                      </div>
                      {followUp.notes && (
                        <p className="text-sm whitespace-pre-wrap mb-3 p-3 bg-muted/50 rounded">
                          {followUp.notes}
                        </p>
                      )}
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        {followUp.assigned_to && (
                          <span className="flex items-center gap-1">
                            <User className="size-3" />
                            {followUp.assigned_to.name}
                          </span>
                        )}
                        {followUp.created_at && (
                          <span>Créé le {formatDateTime(followUp.created_at)}</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <FileText className="size-12 mx-auto mb-3 opacity-30" />
                  <p className="font-medium">Aucune action de suivi</p>
                  <p className="text-sm mt-1">
                    {visit.status === 'PLANNED' 
                      ? 'Les actions de suivi seront créées lors de la clôture de la visite'
                      : 'Aucune action de suivi n\'a été définie pour cette visite'}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Visit History */}
          <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="size-5" />
                  Historique
                </CardTitle>
              </CardHeader>
              <CardContent>
                {visit.events && visit.events.length > 0 ? (
                  <div className="space-y-2">
                    {visit.events.map((event: any, index: number) => (
                    <div
                      key={event.id || index}
                      className="flex gap-3 p-3 rounded-lg border border-border"
                    >
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium text-sm">
                            {event.event_type === 'RESCHEDULED' && '📅 Reprogrammée'}
                            {event.event_type === 'CANCELLED' && '🚫 Annulée'}
                            {event.event_type === 'CLOSED' && '✅ Clôturée'}
                            {event.event_type === 'CREATED' && '➕ Créée'}
                            {!['RESCHEDULED', 'CANCELLED', 'CLOSED', 'CREATED'].includes(event.event_type) && event.event_type}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {event.created_at && formatDateTime(event.created_at)}
                          </span>
                        </div>
                        {event.old_scheduled_at && event.new_scheduled_at && (
                          <p className="text-xs text-muted-foreground">
                            {formatDate(event.old_scheduled_at)} → {formatDate(event.new_scheduled_at)}
                          </p>
                        )}
                        {(event.comment || event.reason) && (
                          <p className="text-xs mt-1">{event.comment || event.reason}</p>
                        )}
                        {event.user && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Par {event.user.name}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Clock className="size-12 mx-auto mb-3 opacity-30" />
                    <p className="font-medium">Aucun événement</p>
                    <p className="text-sm mt-1">L'historique des modifications apparaîtra ici</p>
                  </div>
                )}
              </CardContent>
            </Card>
        </div>

        {/* Right Column - Context Info (1/3) */}
        <div className="space-y-6">
          {/* Client Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Informations Client</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Client</p>
                {client ? (
                  <button
                    onClick={() => navigate(`/clients/${client.id}`)}
                    className="text-primary hover:underline font-medium"
                  >
                    {client.name}
                  </button>
                ) : (
                  <p className="font-medium">Client #{visit.client_id}</p>
                )}
              </div>

              {visit.focal_point && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Point focal</p>
                  <p className="font-medium">{visit.focal_point.name}</p>
                  {visit.focal_point.type && (
                    <p className="text-xs text-muted-foreground">{visit.focal_point.type}</p>
                  )}
                </div>
              )}

              <div>
                <p className="text-sm text-muted-foreground mb-1">Date prévue</p>
                <p className="font-medium">{formatDate(visit.scheduled_at)}</p>
              </div>

              {visit.reason && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Motif</p>
                  <p className="text-sm whitespace-pre-wrap">{visit.reason}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Team Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Équipe</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {visit.created_by ? (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Créé par</p>
                  <p className="font-medium">{visit.created_by.name}</p>
                  <p className="text-xs text-muted-foreground">{visit.created_by.email}</p>
                </div>
              ) : (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Créé par</p>
                  <p className="text-sm text-muted-foreground">User #{visit.created_by_user_id}</p>
                </div>
              )}

              {visit.lead_user ? (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Responsable</p>
                  <p className="font-medium">{visit.lead_user.name}</p>
                </div>
              ) : (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Responsable</p>
                  <p className="text-sm text-muted-foreground italic">Non assigné</p>
                </div>
              )}

              {visit.assignments && visit.assignments.length > 0 ? (
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Participants</p>
                  <div className="flex flex-wrap gap-2">
                    {visit.assignments.map((assignment: any) => (
                      <Badge key={assignment.id} variant="secondary">
                        {assignment.user?.name || `User #${assignment.user_id}`}
                      </Badge>
                    ))}
                  </div>
                </div>
              ) : (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Participants</p>
                  <p className="text-sm text-muted-foreground italic">Aucun participant assigné</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Metadata */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Métadonnées</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              {visit.created_at && (
                <div>
                  <p className="text-muted-foreground">Créée le</p>
                  <p className="font-medium">{formatDateTime(visit.created_at)}</p>
                </div>
              )}
              {visit.updated_at && (
                <div>
                  <p className="text-muted-foreground">Modifiée le</p>
                  <p className="font-medium">{formatDateTime(visit.updated_at)}</p>
                </div>
              )}
              {visit.closed_at && (
                <div>
                  <p className="text-muted-foreground">Clôturée le</p>
                  <p className="font-medium">{formatDateTime(visit.closed_at)}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>


      {/* Modals */}
      {canEdit && (
        <VisitFormModal
          open={isEditModalOpen}
          onOpenChange={setIsEditModalOpen}
          mode="edit"
          visit={visit}
        />
      )}
      {canReschedule && (
        <RescheduleVisitModal
          open={isRescheduleModalOpen}
          onOpenChange={setIsRescheduleModalOpen}
          visitId={visit.id}
          currentScheduledAt={visit.scheduled_at}
        />
      )}
      {canCancel && (
        <CancelVisitModal
          open={isCancelModalOpen}
          onOpenChange={setIsCancelModalOpen}
          visitId={visit.id}
        />
      )}
      {canClose && (
        <CloseVisitModal
          open={isCloseModalOpen}
          onOpenChange={setIsCloseModalOpen}
          visitId={visit.id}
          existingReport={report ? {
            content: report.content,
            outcome: report.outcome as 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL'
          } : null}
        />
      )}
    </div>
  );
}
