import { useState } from 'react';
import { useFocalPoints } from '@/presentation/hooks/use-focal-points';
import { FocalPointCard } from './FocalPointCard';
import { FocalPointFormModal } from './FocalPointFormModal';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Loader2, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface FocalPointsListProps {
  clientId: number;
}

export function FocalPointsList({ clientId }: FocalPointsListProps) {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const { data: focalPoints, isLoading, error } = useFocalPoints(clientId);

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
          <span className="ml-2 text-muted-foreground">Chargement des points focaux...</span>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="py-6">
          <Alert variant="destructive">
            <AlertCircle className="size-4" />
            <AlertDescription>
              Erreur lors du chargement des points focaux: {error.message}
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Points Focaux</CardTitle>
            <Button onClick={() => setIsCreateModalOpen(true)} size="sm">
              <Plus className="size-4 mr-2" />
              Ajouter un point focal
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {!focalPoints || focalPoints.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>Aucun point focal pour ce client.</p>
              <p className="text-sm mt-2">Cliquez sur "Ajouter un point focal" pour commencer.</p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {focalPoints.map((focalPoint) => (
                <FocalPointCard
                  key={focalPoint.id}
                  focalPoint={focalPoint}
                  clientId={clientId}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <FocalPointFormModal
        open={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
        mode="create"
        clientId={clientId}
      />
    </>
  );
}
