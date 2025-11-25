import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader2, Calendar, FileText, CheckCircle, Clock, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Visit, VisitReport } from '@/domain/entities/visit.entity';
import { FollowUp } from '@/domain/entities/follow-up.entity';
import { VisitStatusBadge } from '../visits/VisitStatusBadge';

interface TimelineItem {
  id: string;
  type: 'visit' | 'report' | 'follow-up';
  date: Date;
  title: string;
  description?: string;
  status?: string;
  visitId?: number;
  data: Visit | VisitReport | FollowUp;
}

interface ClientHistoryTimelineProps {
  visits?: Visit[];
  reports?: VisitReport[];
  followUps?: FollowUp[];
  isLoading?: boolean;
}

export function ClientHistoryTimeline({
  visits = [],
  reports = [],
  followUps = [],
  isLoading,
}: ClientHistoryTimelineProps) {
  const navigate = useNavigate();

  // Combine and sort all timeline items
  const timelineItems = useMemo(() => {
    const items: TimelineItem[] = [];

    // Add visits
    visits.forEach((visit) => {
      items.push({
        id: `visit-${visit.id}`,
        type: 'visit',
        date: new Date(visit.scheduled_at),
        title: `Visite ${visit.status === 'CLOSED' ? 'clôturée' : visit.status === 'CANCELLED' ? 'annulée' : 'planifiée'}`,
        description: visit.reason || undefined,
        status: visit.status,
        visitId: visit.id,
        data: visit,
      });
    });

    // Add reports
    reports.forEach((report) => {
      items.push({
        id: `report-${report.id}`,
        type: 'report',
        date: new Date(report.created_at || ''),
        title: report.title,
        description: report.content.substring(0, 150) + (report.content.length > 150 ? '...' : ''),
        visitId: report.visit_id,
        data: report,
      });
    });

    // Add follow-ups
    followUps.forEach((followUp) => {
      items.push({
        id: `followup-${followUp.id}`,
        type: 'follow-up',
        date: new Date(followUp.completed_at || followUp.created_at),
        title: `Action: ${getActionTypeLabel(followUp.action_type)}`,
        description: followUp.notes,
        status: followUp.is_completed ? 'completed' : 'pending',
        data: followUp,
      });
    });

    // Sort by date (most recent first)
    return items.sort((a, b) => b.date.getTime() - a.date.getTime());
  }, [visits, reports, followUps]);

  const getActionTypeLabel = (type: string): string => {
    const labels: Record<string, string> = {
      call: 'Appel',
      email: 'Email',
      visit: 'Visite',
      meeting: 'Réunion',
      other: 'Autre',
    };
    return labels[type] || type;
  };

  const formatDate = (date: Date) => {
    try {
      return format(date, 'dd MMMM yyyy à HH:mm', { locale: fr });
    } catch {
      return date.toString();
    }
  };

  const getTimelineIcon = (type: string) => {
    switch (type) {
      case 'visit':
        return <Calendar className="size-5" />;
      case 'report':
        return <FileText className="size-5" />;
      case 'follow-up':
        return <CheckCircle className="size-5" />;
      default:
        return <Clock className="size-5" />;
    }
  };

  const getTimelineColor = (item: TimelineItem) => {
    if (item.type === 'visit') {
      if (item.status === 'CLOSED') return 'bg-success/20 text-success';
      if (item.status === 'CANCELLED') return 'bg-destructive/20 text-destructive';
      return 'bg-primary/20 text-primary';
    }
    if (item.type === 'report') return 'bg-info/20 text-info';
    if (item.type === 'follow-up') {
      return item.status === 'completed' ? 'bg-success/20 text-success' : 'bg-warning/20 text-warning';
    }
    return 'bg-muted text-muted-foreground';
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

  if (timelineItems.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Historique des interactions</CardTitle>
        </CardHeader>
        <CardContent className="p-12 text-center">
          <Clock className="size-12 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground">Aucune interaction enregistrée pour ce client</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Historique des interactions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-border" />

          {/* Timeline items */}
          <div className="space-y-6">
            {timelineItems.map((item) => (
              <div key={item.id} className="relative flex gap-4">
                {/* Icon */}
                <div
                  className={`relative z-10 flex size-12 items-center justify-center rounded-full ${getTimelineColor(item)}`}
                >
                  {getTimelineIcon(item.type)}
                </div>

                {/* Content */}
                <div className="flex-1 pb-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold">{item.title}</h4>
                        {item.type === 'visit' && item.status && (
                          <VisitStatusBadge status={item.status as any} />
                        )}
                        {item.type === 'follow-up' && (
                          <Badge variant={item.status === 'completed' ? 'success' : 'secondary'}>
                            {item.status === 'completed' ? 'Terminé' : 'En attente'}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{formatDate(item.date)}</p>
                      {item.description && (
                        <p className="text-sm text-foreground/80 whitespace-pre-wrap">
                          {item.description}
                        </p>
                      )}
                    </div>

                    {/* Action button */}
                    {item.visitId && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate(`/visits/${item.visitId}`)}
                      >
                        <ExternalLink className="size-4" />
                        Voir la visite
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
