import { useState } from 'react';
import { VisitReport } from '@/domain/entities/visit.entity';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Edit, User, Calendar, Loader2 } from 'lucide-react';
import { format, differenceInHours } from 'date-fns';
import { fr } from 'date-fns/locale';
import { VisitReportEditModal } from './VisitReportEditModal';

interface VisitReportDisplayProps {
  report: VisitReport;
  isLoading?: boolean;
}

export function VisitReportDisplay({ report, isLoading }: VisitReportDisplayProps) {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Check if report can be edited (within 24 hours of creation)
  const canEdit = () => {
    if (!report.created_at) return false;
    const hoursSinceCreation = differenceInHours(new Date(), new Date(report.created_at));
    return hoursSinceCreation < 24;
  };

  const formatDateTime = (dateString: string | null) => {
    if (!dateString) return '-';
    try {
      return format(new Date(dateString), 'dd MMMM yyyy à HH:mm', { locale: fr });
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

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="text-xl mb-2">{report.title}</CardTitle>
              <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <User className="size-4" />
                  <span>Auteur: User #{report.author_user_id}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Calendar className="size-4" />
                  <span>Créé le {formatDateTime(report.created_at)}</span>
                </div>
                {report.updated_at && report.updated_at !== report.created_at && (
                  <Badge variant="secondary" className="text-xs">
                    Modifié le {formatDateTime(report.updated_at)}
                  </Badge>
                )}
              </div>
            </div>
            {canEdit() && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsEditModalOpen(true)}
                className="ml-4"
              >
                <Edit className="size-4" />
                Modifier
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="prose prose-sm max-w-none">
            <div className="whitespace-pre-wrap bg-muted/30 p-4 rounded-lg border border-border">
              {report.content}
            </div>
          </div>

          {!canEdit() && (
            <div className="mt-4 text-xs text-muted-foreground bg-info/10 p-3 rounded border border-info/20">
              <strong>Note:</strong> Ce rapport ne peut plus être modifié (délai de 24 heures
              dépassé).
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Modal */}
      {canEdit() && (
        <VisitReportEditModal
          open={isEditModalOpen}
          onOpenChange={setIsEditModalOpen}
          report={report}
        />
      )}
    </>
  );
}
