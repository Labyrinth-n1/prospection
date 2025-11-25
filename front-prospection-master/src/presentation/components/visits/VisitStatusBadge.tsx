import { VisitStatus } from '@/domain/entities/visit.entity';
import { Badge } from '@/components/ui/badge';
import { Calendar, CheckCircle, XCircle } from 'lucide-react';

interface VisitStatusBadgeProps {
  status: VisitStatus;
}

export function VisitStatusBadge({ status }: VisitStatusBadgeProps) {
  const statusConfig = {
    PLANNED: {
      label: 'Planifiée',
      variant: 'info' as const,
      icon: Calendar,
    },
    CLOSED: {
      label: 'Terminée',
      variant: 'success' as const,
      icon: CheckCircle,
    },
    CANCELLED: {
      label: 'Annulée',
      variant: 'destructive' as const,
      icon: XCircle,
    },
  };

  const config = statusConfig[status] || {
    label: status || 'Inconnu',
    variant: 'secondary' as const,
    icon: Calendar,
  };
  const Icon = config.icon;

  return (
    <Badge variant={config.variant} className="inline-flex items-center gap-1">
      <Icon className="size-3" />
      {config.label}
    </Badge>
  );
}
