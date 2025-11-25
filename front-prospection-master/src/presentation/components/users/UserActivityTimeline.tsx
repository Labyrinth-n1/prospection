/**
 * User Activity Timeline Component
 * Displays a timeline of user's recent activities (visits, reports, follow-ups)
 */

import { useMemo } from 'react';
import { useVisits } from '@/presentation/hooks/use-visits';
import { useFollowUps } from '@/presentation/hooks/use-follow-ups';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Calendar, FileText, CheckCircle, MapPin } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface UserActivityTimelineProps {
  userId: number;
}

interface TimelineActivity {
  id: string;
  type: 'visit' | 'follow_up';
  title: string;
  description: string;
  timestamp: string;
  status?: string;
  icon: React.ReactNode;
  color: string;
}

export function UserActivityTimeline({ userId }: UserActivityTimelineProps) {
  // Fetch user's visits (using assigned_to parameter)
  const { data: visitsData, isLoading: visitsLoading } = useVisits({
    assigned_to: userId,
    per_page: 10,
    sort_by: 'scheduled_at',
    sort_order: 'desc',
  });

  // Fetch user's follow-ups (using created_by parameter)
  const { data: followUpsData, isLoading: followUpsLoading } = useFollowUps({
    created_by: userId,
    per_page: 10,
    sort_by: 'created_at',
    sort_order: 'desc',
  });

  // Combine and sort activities
  const activities = useMemo<TimelineActivity[]>(() => {
    const combined: TimelineActivity[] = [];

    // Add visits
    if (visitsData?.data) {
      visitsData.data.forEach((visit) => {
        combined.push({
          id: `visit-${visit.id}`,
          type: 'visit',
          title: `Visite - ${visit.client?.name || 'Client'}`,
          description: visit.reason || 'Aucune description',
          timestamp: visit.scheduled_at,
          status: visit.status,
          icon: <MapPin className="size-4" />,
          color: getVisitColor(visit.status),
        });
      });
    }

    // Add follow-ups
    if (followUpsData?.data) {
      followUpsData.data.forEach((followUp) => {
        combined.push({
          id: `followup-${followUp.id}`,
          type: 'follow_up',
          title: `Action - ${followUp.action_type}`,
          description: followUp.notes || 'Aucune description',
          timestamp: followUp.created_at,
          status: followUp.is_completed ? 'completed' : 'pending',
          icon: <CheckCircle className="size-4" />,
          color: followUp.is_completed ? 'text-green-500' : 'text-blue-500',
        });
      });
    }

    // Sort by timestamp (most recent first)
    return combined.sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }, [visitsData, followUpsData]);

  const isLoading = visitsLoading || followUpsLoading;

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Activités Récentes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <Loader2 className="size-8 animate-spin text-muted-foreground" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (activities.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Activités Récentes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <FileText className="size-12 mx-auto mb-2 opacity-50" />
            <p>Aucune activité récente</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Activités Récentes</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-border" />

          {/* Activities */}
          <div className="space-y-6">
            {activities.map((activity) => (
              <div key={activity.id} className="relative pl-10">
                {/* Timeline dot */}
                <div
                  className={`absolute left-0 top-1 size-8 rounded-full border-2 border-background bg-card flex items-center justify-center ${activity.color}`}
                >
                  {activity.icon}
                </div>

                {/* Activity content */}
                <div className="space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <h4 className="font-medium">{activity.title}</h4>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {activity.description}
                      </p>
                    </div>
                    {activity.status && (
                      <span
                        className={`px-2 py-1 rounded-full text-xs whitespace-nowrap ${getStatusBadgeClass(
                          activity.status
                        )}`}
                      >
                        {getStatusLabel(activity.status)}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Calendar className="size-3" />
                    <span>
                      {format(new Date(activity.timestamp), 'PPp', { locale: fr })}
                    </span>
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

// Helper functions
function getVisitColor(status: string): string {
  switch (status) {
    case 'PLANNED':
      return 'text-blue-500';
    case 'CLOSED':
      return 'text-green-500';
    case 'CANCELLED':
      return 'text-red-500';
    default:
      return 'text-gray-500';
  }
}

function getStatusBadgeClass(status: string): string {
  switch (status) {
    case 'PLANNED':
      return 'bg-blue-100 text-blue-800';
    case 'CLOSED':
    case 'completed':
      return 'bg-green-100 text-green-800';
    case 'CANCELLED':
      return 'bg-red-100 text-red-800';
    case 'pending':
      return 'bg-yellow-100 text-yellow-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

function getStatusLabel(status: string): string {
  switch (status) {
    case 'PLANNED':
      return 'Planifiée';
    case 'CLOSED':
      return 'Terminée';
    case 'CANCELLED':
      return 'Annulée';
    case 'completed':
      return 'Complétée';
    case 'pending':
      return 'En attente';
    default:
      return status;
  }
}
