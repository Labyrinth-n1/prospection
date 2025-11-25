import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader2, CheckCircle, Clock, Phone, Mail, Calendar, Users, MoreHorizontal } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { FollowUp, FollowUpActionType } from '@/domain/entities/follow-up.entity';
import { FollowUpActions } from './FollowUpActions';

interface FollowUpTimelineProps {
  followUps: FollowUp[];
  isLoading?: boolean;
  onEdit?: (followUpId: number) => void;
  showClientInfo?: boolean;
  showActions?: boolean;
}

export function FollowUpTimeline({
  followUps = [],
  isLoading,
  onEdit,
  showClientInfo = false,
  showActions = true,
}: FollowUpTimelineProps) {
  // Sort follow-ups by date (most recent first)
  const sortedFollowUps = useMemo(() => {
    return [...followUps].sort((a, b) => {
      const dateA = new Date(a.completed_at || a.created_at);
      const dateB = new Date(b.completed_at || b.created_at);
      return dateB.getTime() - dateA.getTime();
    });
  }, [followUps]);

  const getActionTypeLabel = (type: FollowUpActionType): string => {
    const labels: Record<FollowUpActionType, string> = {
      call: 'Appel',
      email: 'Email',
      visit: 'Visite',
      meeting: 'Réunion',
      other: 'Autre',
    };
    return labels[type];
  };

  const getActionIcon = (type: FollowUpActionType) => {
    switch (type) {
      case 'call':
        return <Phone className="size-5" />;
      case 'email':
        return <Mail className="size-5" />;
      case 'visit':
        return <Calendar className="size-5" />;
      case 'meeting':
        return <Users className="size-5" />;
      default:
        return <MoreHorizontal className="size-5" />;
    }
  };

  const getActionColor = (followUp: FollowUp) => {
    if (followUp.is_completed) {
      return 'bg-success/20 text-success';
    }
    if (followUp.due_date) {
      const dueDate = new Date(followUp.due_date);
      const now = new Date();
      if (dueDate < now) {
        return 'bg-destructive/20 text-destructive'; // Overdue
      }
      return 'bg-warning/20 text-warning'; // Upcoming
    }
    return 'bg-muted text-muted-foreground';
  };

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'dd MMMM yyyy à HH:mm', { locale: fr });
    } catch {
      return dateString;
    }
  };

  const formatShortDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'dd MMM yyyy', { locale: fr });
    } catch {
      return dateString;
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <Loader2 className="size-8 animate-spin text-muted-foreground mx-auto" />
        </CardContent>
      </Card>
    );
  }

  if (sortedFollowUps.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Historique des actions</CardTitle>
        </CardHeader>
        <CardContent className="p-12 text-center">
          <Clock className="size-12 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground">Aucune action enregistrée</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Historique des actions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-border" />

          {/* Timeline items */}
          <div className="space-y-6">
            {sortedFollowUps.map((followUp) => (
              <div key={followUp.id} className="relative flex gap-4">
                {/* Icon */}
                <div
                  className={`relative z-10 flex size-12 items-center justify-center rounded-full ${getActionColor(followUp)}`}
                >
                  {getActionIcon(followUp.action_type)}
                </div>

                {/* Content */}
                <div className="flex-1 pb-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold">
                          {getActionTypeLabel(followUp.action_type)}
                        </h4>
                        {followUp.is_completed ? (
                          <Badge variant="success">
                            <CheckCircle className="size-3 mr-1" />
                            Terminée
                          </Badge>
                        ) : followUp.due_date ? (
                          <Badge variant="secondary">
                            <Clock className="size-3 mr-1" />
                            Planifiée
                          </Badge>
                        ) : (
                          <Badge variant="secondary">En attente</Badge>
                        )}
                      </div>

                      {/* Date information */}
                      <div className="text-sm text-muted-foreground mb-2">
                        {followUp.is_completed && followUp.completed_at ? (
                          <span>Terminée le {formatDate(followUp.completed_at)}</span>
                        ) : followUp.due_date ? (
                          <span>Échéance: {formatShortDate(followUp.due_date)}</span>
                        ) : (
                          <span>Créée le {formatDate(followUp.created_at)}</span>
                        )}
                      </div>

                      {/* Notes */}
                      {followUp.notes && (
                        <p className="text-sm text-foreground/80 whitespace-pre-wrap">
                          {followUp.notes}
                        </p>
                      )}

                      {/* Client info (if enabled) */}
                      {showClientInfo && (
                        <div className="mt-2 text-xs text-muted-foreground">
                          Client #{followUp.client_id}
                          {followUp.visit_id && ` • Visite #${followUp.visit_id}`}
                        </div>
                      )}

                      {/* Action buttons */}
                      {showActions && (
                        <div className="mt-3">
                          <FollowUpActions followUp={followUp} />
                        </div>
                      )}
                    </div>

                    {/* Edit button */}
                    {onEdit && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEdit(followUp.id)}
                      >
                        Modifier
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
