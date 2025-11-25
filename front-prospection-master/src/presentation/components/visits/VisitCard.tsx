import { Visit } from '@/domain/entities/visit.entity';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { VisitStatusBadge } from './VisitStatusBadge';
import { Calendar, MapPin, User, Users } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface VisitCardProps {
  visit: Visit;
  onClick?: () => void;
}

export function VisitCard({ visit, onClick }: VisitCardProps) {
  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'dd MMMM yyyy à HH:mm', { locale: fr });
    } catch {
      return dateString;
    }
  };

  return (
    <Card
      className={onClick ? 'cursor-pointer hover:shadow-md transition-shadow' : ''}
      onClick={onClick}
    >
      <CardHeader>
        <div className="flex items-start justify-between">
          <CardTitle className="text-lg">Visite Client #{visit.client_id}</CardTitle>
          <VisitStatusBadge status={visit.status} />
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-2 text-sm">
          <Calendar className="size-4 text-muted-foreground" />
          <span>{formatDate(visit.scheduled_at)}</span>
        </div>

        {visit.reason && (
          <div className="flex items-start gap-2 text-sm">
            <MapPin className="size-4 text-muted-foreground mt-0.5" />
            <span className="flex-1">{visit.reason}</span>
          </div>
        )}

        {visit.lead_user_id && (
          <div className="flex items-center gap-2 text-sm">
            <User className="size-4 text-muted-foreground" />
            <span>Responsable: User #{visit.lead_user_id}</span>
          </div>
        )}

        {visit.assigned_users && visit.assigned_users.length > 0 && (
          <div className="flex items-center gap-2 text-sm">
            <Users className="size-4 text-muted-foreground" />
            <span>{visit.assigned_users.length} participant(s)</span>
          </div>
        )}

        {visit.cancellation_reason && (
          <div className="text-sm text-destructive bg-destructive/10 p-2 rounded">
            <strong>Raison d'annulation:</strong> {visit.cancellation_reason}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
