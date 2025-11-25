import { Visit } from '@/domain/entities/visit.entity';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useNavigate } from 'react-router-dom';
import { VisitStatusBadge } from './VisitStatusBadge';
import { Clock, MapPin, User, FileText } from 'lucide-react';

interface DayVisitsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  date: Date | null;
  visits: Visit[];
}

export function DayVisitsModal({ open, onOpenChange, date, visits }: DayVisitsModalProps) {
  const navigate = useNavigate();

  if (!date) return null;

  const handleVisitClick = (visitId: number) => {
    onOpenChange(false);
    navigate(`/visits/${visitId}`);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">
            Visites du {format(date, 'dd MMMM yyyy', { locale: fr })}
          </DialogTitle>
          <p className="text-sm text-muted-foreground">
            {visits.length} visite{visits.length > 1 ? 's' : ''} prévue{visits.length > 1 ? 's' : ''}
          </p>
        </DialogHeader>

        <div className="space-y-3 mt-4">
          {visits.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Aucune visite prévue ce jour
            </div>
          ) : (
            visits.map((visit) => (
              <button
                key={visit.id}
                onClick={() => handleVisitClick(visit.id)}
                className="w-full p-4 rounded-lg border border-border hover:border-primary hover:bg-accent transition-all text-left group"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Clock className="size-4 text-muted-foreground" />
                    <span className="font-semibold text-lg">
                      {format(new Date(visit.scheduled_at), 'HH:mm')}
                    </span>
                  </div>
                  <VisitStatusBadge status={visit.status} />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <MapPin className="size-4 text-muted-foreground flex-shrink-0" />
                    <div>
                      <div className="font-medium group-hover:text-primary transition-colors">
                        {visit.client?.name || `Client #${visit.client_id}`}
                      </div>
                      {visit.client?.address && (
                        <div className="text-sm text-muted-foreground">
                          {visit.client.address}
                        </div>
                      )}
                    </div>
                  </div>

                  {visit.focal_point && (
                    <div className="flex items-center gap-2">
                      <User className="size-4 text-muted-foreground flex-shrink-0" />
                      <div className="text-sm">
                        <span className="font-medium">{visit.focal_point.name}</span>
                        {visit.focal_point.position && (
                          <span className="text-muted-foreground"> - {visit.focal_point.position}</span>
                        )}
                      </div>
                    </div>
                  )}

                  {visit.reason && (
                    <div className="flex items-start gap-2 mt-2 p-2 bg-muted/50 rounded">
                      <FileText className="size-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                      <div className="text-sm text-foreground line-clamp-2">
                        <span className="font-medium">Motif: </span>
                        {visit.reason}
                      </div>
                    </div>
                  )}

                  {visit.assigned_users && visit.assigned_users.length > 0 && (
                    <div className="flex items-center gap-2 mt-2">
                      <User className="size-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">
                        {visit.assigned_users.length} participant{visit.assigned_users.length > 1 ? 's' : ''}
                      </span>
                    </div>
                  )}
                </div>
              </button>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
