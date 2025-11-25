import { useState } from 'react';
import { Client } from '@/domain/entities/client.entity';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
import { MoreVertical, Eye, Edit, Trash2, Calendar, UserPlus, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useDeleteClient } from '@/presentation/hooks/use-clients';
import { useCan } from '@/presentation/hooks/use-can';
import { ClientFormModal } from './ClientFormModal';
import { VisitFormModal } from '@/presentation/components/visits/VisitFormModal';

interface ClientActionsProps {
  client: Client;
}

export function ClientActions({ client }: ClientActionsProps) {
  const navigate = useNavigate();
  const can = useCan();
  const deleteClient = useDeleteClient();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isCreateVisitModalOpen, setIsCreateVisitModalOpen] = useState(false);

  const handleView = () => {
    navigate(`/clients/${client.id}`);
  };

  const handleEdit = () => {
    setIsEditModalOpen(true);
  };

  const handleDelete = async () => {
    try {
      await deleteClient.mutateAsync(client.id);
      setIsDeleteDialogOpen(false);
    } catch (error) {
      console.error('Error deleting client:', error);
    }
  };

  const handleCreateVisit = () => {
    setIsCreateVisitModalOpen(true);
  };

  const handleCreateFocalPoint = () => {
    navigate(`/clients/${client.id}?tab=focal-points&action=create`);
  };

  const handleViewContracts = () => {
    navigate(`/clients/${client.id}?tab=contracts`);
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <MoreVertical className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem onClick={handleView}>
            <Eye className="size-4 mr-2" />
            Voir les détails
          </DropdownMenuItem>

          {can.editClient && (
            <DropdownMenuItem onClick={handleEdit}>
              <Edit className="size-4 mr-2" />
              Modifier
            </DropdownMenuItem>
          )}

          <DropdownMenuSeparator />

          {can.createVisit && (
            <DropdownMenuItem onClick={handleCreateVisit}>
              <Calendar className="size-4 mr-2" />
              Créer une visite
            </DropdownMenuItem>
          )}

          {can.createFocalPoint && (
            <DropdownMenuItem onClick={handleCreateFocalPoint}>
              <UserPlus className="size-4 mr-2" />
              Ajouter un interlocuteur
            </DropdownMenuItem>
          )}

          <DropdownMenuItem onClick={handleViewContracts}>
            <FileText className="size-4 mr-2" />
            Voir les contrats
          </DropdownMenuItem>

          {can.deleteClient && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => setIsDeleteDialogOpen(true)}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="size-4 mr-2" />
                Supprimer
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Edit Modal */}
      <ClientFormModal
        open={isEditModalOpen}
        onOpenChange={setIsEditModalOpen}
        mode="edit"
        client={client}
      />

      {/* Create Visit Modal */}
      <VisitFormModal
        open={isCreateVisitModalOpen}
        onOpenChange={setIsCreateVisitModalOpen}
        mode="create"
        defaultClientId={client.id}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer le client <strong>{client.name}</strong> ?
              Cette action est irréversible et supprimera également toutes les données associées
              (visites, contrats, interlocuteurs, etc.).
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteClient.isPending ? 'Suppression...' : 'Supprimer'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
