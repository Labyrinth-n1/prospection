import { Client } from '@/domain/entities/client.entity';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ClientStatusBadge } from './ClientStatusBadge';
import { Mail, Phone, MapPin, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getClientTypeLabel } from '@/presentation/utils/client.utils';

interface ClientCardProps {
  client: Client;
  onClick?: () => void;
  className?: string;
}

export function ClientCard({ client, onClick, className }: ClientCardProps) {
  return (
    <Card
      className={cn(
        'hover:shadow-md transition-shadow',
        onClick && 'cursor-pointer',
        className
      )}
      onClick={onClick}
    >
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg">{client.name}</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              {getClientTypeLabel(client.type)}
            </p>
          </div>
          <ClientStatusBadge status={client.status} />
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {client.contact_name && (
          <div className="flex items-center gap-2 text-sm">
            <User className="size-4 text-muted-foreground" />
            <span>{client.contact_name}</span>
          </div>
        )}
        {client.email && (
          <div className="flex items-center gap-2 text-sm">
            <Mail className="size-4 text-muted-foreground" />
            <span className="truncate">{client.email}</span>
          </div>
        )}
        {client.phone && (
          <div className="flex items-center gap-2 text-sm">
            <Phone className="size-4 text-muted-foreground" />
            <span>{client.phone}</span>
          </div>
        )}
        {client.city && (
          <div className="flex items-center gap-2 text-sm">
            <MapPin className="size-4 text-muted-foreground" />
            <span>{client.city}{client.country && `, ${client.country}`}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
