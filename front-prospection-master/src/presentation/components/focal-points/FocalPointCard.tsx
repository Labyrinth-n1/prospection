import { useState } from 'react';
import { FocalPoint } from '@/domain/entities/focal-point.entity';
import { useDeleteFocalPoint } from '@/presentation/hooks/use-focal-points';
import { FocalPointFormModal } from './FocalPointFormModal';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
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
import { Badge } from '@/components/ui/badge';
import { Mail, Phone, MapPin, User, Edit, Trash2, Building2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FocalPointCardProps {
  focalPoint: FocalPoint;
  clientId: number;
  className?: string;
}

export function FocalPointCard({ focalPoint, clientId, className }: FocalPointCardProps) {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const deleteFocalPoint = useDeleteFocalPoint();

  const handleDelete = async () => {
    try {
      await deleteFocalPoint.mutateAsync({ clientId, id: focalPoint.id });
      setIsDeleteDialogOpen(false);
    } catch (error) {
      // Error handling is done in the hook
      console.error('Delete error:', error);
    }
  };

  const getFocalPointTypeLabel = (type: string) => {
    switch (type) {
      case 'SITE':
        return 'Site';
      case 'CONTACT':
        return 'Contact';
      case 'MIXED':
        return 'Site & Contact';
      default:
        return type;
    }
  };

  const getFocalPointTypeVariant = (type: string): 'primary' | 'secondary' | 'outline' => {
    switch (type) {
      case 'SITE':
        return 'secondary';
      case 'CONTACT':
        return 'primary';
      case 'MIXED':
        return 'outline';
      default:
        return 'primary';
    }
  };

  return (
    <>
      <Card className={cn('hover:shadow-md transition-shadow', className)}>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="text-base">{focalPoint.name}</CardTitle>
              <Badge variant={getFocalPointTypeVariant(focalPoint.type)} className="mt-2">
                {getFocalPointTypeLabel(focalPoint.type)}
              </Badge>
            </div>
            <div className="flex gap-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsEditModalOpen(true)}
                title="Modifier"
              >
                <Edit className="size-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsDeleteDialogOpen(true)}
                title="Supprimer"
              >
                <Trash2 className="size-4 text-destructive" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          {focalPoint.contact_name && (
            <div className="flex items-center gap-2 text-sm">
              <User className="size-4 text-muted-foreground flex-shrink-0" />
              <span>{focalPoint.contact_name}</span>
            </div>
          )}
          {focalPoint.role && (
            <div className="flex items-center gap-2 text-sm">
              <Building2 className="size-4 text-muted-foreground flex-shrink-0" />
              <span className="text-muted-foreground">{focalPoint.role}</span>
            </div>
          )}
          {focalPoint.email && (
            <div className="flex items-center gap-2 text-sm">
              <Mail className="size-4 text-muted-foreground flex-shrink-0" />
              <span className="truncate">{focalPoint.email}</span>
            </div>
          )}
          {focalPoint.phone && (
            <div className="flex items-center gap-2 text-sm">
              <Phone className="size-4 text-muted-foreground flex-shrink-0" />
              <span>{focalPoint.phone}</span>
            </div>
          )}
          {(focalPoint.address || focalPoint.city) && (
            <div className="flex items-start gap-2 text-sm">
              <MapPin className="size-4 text-muted-foreground flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                {focalPoint.address && <div>{focalPoint.address}</div>}
                {focalPoint.city && (
                  <div>
                    {focalPoint.postal_code && `${focalPoint.postal_code} `}
                    {focalPoint.city}
                    {focalPoint.country && `, ${focalPoint.country}`}
                  </div>
                )}
              </div>
            </div>
          )}
          {focalPoint.notes && (
            <div className="pt-2 border-t">
              <p className="text-sm text-muted-foreground line-clamp-2">{focalPoint.notes}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <FocalPointFormModal
        open={isEditModalOpen}
        onOpenChange={setIsEditModalOpen}
        mode="edit"
        clientId={clientId}
        focalPoint={focalPoint}
      />

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer le point focal "{focalPoint.name}" ?
              Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={deleteFocalPoint.isPending}
            >
              {deleteFocalPoint.isPending ? 'Suppression...' : 'Supprimer'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
