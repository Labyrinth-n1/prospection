import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useClient, useDeleteClient, useConvertToActive } from '@/presentation/hooks/use-clients';
import { useVisits } from '@/presentation/hooks/use-visits';
import { useFollowUps } from '@/presentation/hooks/use-follow-ups';
import { useReportsByClientId } from '@/presentation/hooks/use-reports';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ClientStatusBadge } from '../../components/clients/ClientStatusBadge';
import { ClientFormModal } from '../../components/clients/ClientFormModal';
import { FocalPointsList } from '../../components/focal-points/FocalPointsList';
import { ProductsList } from '../../components/products/ProductsList';
import { ClientHistoryTimeline } from '../../components/clients/ClientHistoryTimeline';
import { ArrowLeft, Edit, Trash2, Loader2, Mail, Phone, MapPin, User, Building2, FileText, CheckCircle } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { getClientTypeLabel } from '@/presentation/utils/client.utils';
import { useCan } from '@/presentation/hooks/use-can';
import { PermissionGate } from '@/presentation/components/common/PermissionGate';

export function ClientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const can = useCan();
  const clientId = parseInt(id || '0', 10);

  const { data: client, isLoading, isError, error } = useClient(clientId);
  const deleteClient = useDeleteClient();
  const convertToActive = useConvertToActive();

  // Fetch history data for the timeline
  const { data: visitsData, isLoading: isVisitsLoading } = useVisits({ client_id: clientId });
  const { data: followUpsData, isLoading: isFollowUpsLoading } = useFollowUps({
    client_id: clientId,
  });
  const { data: reports, isLoading: isReportsLoading } = useReportsByClientId(clientId);

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'info' | 'focal-points' | 'products' | 'visits' | 'follow-ups' | 'history'>('info');

  const handleDelete = async () => {
    try {
      await deleteClient.mutateAsync(clientId);
      navigate('/clients');
    } catch (error) {
      console.error('Error deleting client:', error);
    }
  };

  const handleConvertToActive = async () => {
    try {
      await convertToActive.mutateAsync(clientId);
    } catch (error) {
      console.error('Error converting client:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="size-8 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  if (isError || !client) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-destructive mb-4">
              {error?.message || 'Client non trouvé'}
            </p>
            <Button onClick={() => navigate('/clients')}>
              <ArrowLeft className="size-4" />
              Retour à la liste
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => navigate('/clients')}>
            <ArrowLeft className="size-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">{client.name}</h1>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-sm text-muted-foreground">{getClientTypeLabel(client.type)}</span>
              <span className="text-muted-foreground">•</span>
              <ClientStatusBadge status={client.status} />
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          {client.status === 'PROSPECT' && (
            <PermissionGate permissions="convert-client">
              <Button
                variant="primary"
                onClick={handleConvertToActive}
                disabled={convertToActive.isPending || !can.convertClient}
              >
                {convertToActive.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <CheckCircle className="size-4" />
                )}
                Convertir en actif
              </Button>
            </PermissionGate>
          )}
          <PermissionGate permissions="edit-client">
            <Button 
              variant="outline" 
              onClick={() => setIsEditModalOpen(true)}
              disabled={!can.editClient}
            >
              <Edit className="size-4" />
              Modifier
            </Button>
          </PermissionGate>
          <PermissionGate permissions="delete-client">
            <Button 
              variant="destructive" 
              onClick={() => setIsDeleteDialogOpen(true)}
              disabled={!can.deleteClient}
            >
              <Trash2 className="size-4" />
              Supprimer
            </Button>
          </PermissionGate>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-border">
        <div className="flex gap-4">
          <button
            onClick={() => setActiveTab('info')}
            className={`px-4 py-2 border-b-2 transition-colors ${
              activeTab === 'info'
                ? 'border-primary text-primary font-medium'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            Informations
          </button>
          <button
            onClick={() => setActiveTab('focal-points')}
            className={`px-4 py-2 border-b-2 transition-colors ${
              activeTab === 'focal-points'
                ? 'border-primary text-primary font-medium'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            Points focaux
          </button>
          <button
            onClick={() => setActiveTab('products')}
            className={`px-4 py-2 border-b-2 transition-colors ${
              activeTab === 'products'
                ? 'border-primary text-primary font-medium'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            Produits
          </button>
          <button
            onClick={() => setActiveTab('visits')}
            className={`px-4 py-2 border-b-2 transition-colors ${
              activeTab === 'visits'
                ? 'border-primary text-primary font-medium'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            Visites
          </button>
          <button
            onClick={() => setActiveTab('follow-ups')}
            className={`px-4 py-2 border-b-2 transition-colors ${
              activeTab === 'follow-ups'
                ? 'border-primary text-primary font-medium'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            Suivis
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2 border-b-2 transition-colors ${
              activeTab === 'history'
                ? 'border-primary text-primary font-medium'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            Historique
          </button>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'info' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Contact & Address */}
          <div className="lg:col-span-2 space-y-6">
            {/* Contact Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="size-5" />
                  Informations de contact
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Nom du contact</p>
                      <p className="text-base font-medium">{client.contact_name || '-'}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Email</p>
                      {client.email ? (
                        <div className="flex items-center gap-2">
                          <Mail className="size-4 text-muted-foreground flex-shrink-0" />
                          <a href={`mailto:${client.email}`} className="text-primary hover:underline break-all">
                            {client.email}
                          </a>
                        </div>
                      ) : (
                        <p className="text-base">-</p>
                      )}
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Téléphone</p>
                      {client.phone ? (
                        <div className="flex items-center gap-2">
                          <Phone className="size-4 text-muted-foreground flex-shrink-0" />
                          <a href={`tel:${client.phone}`} className="text-primary hover:underline">
                            {client.phone}
                          </a>
                        </div>
                      ) : (
                        <p className="text-base">-</p>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Address Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="size-5" />
                  Adresse
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {client.address ? (
                    <>
                      <div>
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Rue</p>
                        <p className="text-base">{client.address}</p>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Code postal</p>
                          <p className="text-base">{client.postal_code || '-'}</p>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Ville</p>
                          <p className="text-base">{client.city || '-'}</p>
                        </div>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Pays</p>
                        <p className="text-base">{client.country || '-'}</p>
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-8">
                      <MapPin className="size-12 text-muted-foreground/30 mx-auto mb-3" />
                      <p className="text-sm text-muted-foreground">Aucune adresse disponible</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Notes */}
            {client.notes && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="size-5" />
                    Notes
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm whitespace-pre-wrap bg-muted/30 p-4 rounded-lg border border-border">
                    {client.notes}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column - Additional Info */}
          <div className="space-y-6">
            {/* Type & Status */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="size-5" />
                  Informations supplémentaires
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Type de client</p>
                  <div className="flex items-center gap-2 bg-muted/30 px-3 py-2 rounded-lg">
                    <Building2 className="size-4 text-muted-foreground" />
                    <p className="font-medium">{getClientTypeLabel(client.type)}</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Statut</p>
                  <ClientStatusBadge status={client.status} className="text-sm px-3 py-1.5" />
                </div>
              </CardContent>
            </Card>

            {/* Dates */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Dates</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Créé le</p>
                  <p className="text-sm font-medium">
                    {client.created_at ? new Date(client.created_at).toLocaleDateString('fr-FR', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    }) : '-'}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Dernière modification</p>
                  <p className="text-sm font-medium">
                    {client.updated_at ? new Date(client.updated_at).toLocaleDateString('fr-FR', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    }) : '-'}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {activeTab === 'focal-points' && (
        <FocalPointsList clientId={clientId} />
      )}

      {activeTab === 'products' && (
        <ProductsList clientId={clientId} />
      )}

      {activeTab === 'visits' && (
        <Card>
          <CardHeader>
            <CardTitle>Visites du client</CardTitle>
          </CardHeader>
          <CardContent>
            {isVisitsLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="size-8 animate-spin text-muted-foreground" />
              </div>
            ) : visitsData?.data && visitsData.data.length > 0 ? (
              <div className="space-y-4">
                {visitsData.data.map((visit) => (
                  <div
                    key={visit.id}
                    className="border border-border rounded-lg p-4 hover:bg-muted/30 transition-colors cursor-pointer"
                    onClick={() => navigate(`/visits/${visit.id}`)}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h3 className="font-semibold text-base">
                          {visit.reason || 'Visite'}
                        </h3>
                        <p className="text-sm text-muted-foreground mt-1">
                          {new Date(visit.scheduled_at).toLocaleDateString('fr-FR', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                        {visit.lead_user && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Responsable: {visit.lead_user.name}
                          </p>
                        )}
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                          visit.status === 'CLOSED'
                            ? 'bg-green-100 text-green-800'
                            : visit.status === 'CANCELLED'
                            ? 'bg-red-100 text-red-800'
                            : visit.status === 'PLANNED'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {visit.status === 'CLOSED' ? 'Terminée' : 
                         visit.status === 'CANCELLED' ? 'Annulée' :
                         visit.status === 'PLANNED' ? 'Planifiée' : visit.status}
                      </span>
                    </div>
                    {visit.cancellation_reason && (
                      <p className="text-sm text-red-600 mt-2">
                        Raison d'annulation: {visit.cancellation_reason}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground">Aucune visite pour ce client</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === 'follow-ups' && (
        <Card>
          <CardHeader>
            <CardTitle>Suivis du client</CardTitle>
          </CardHeader>
          <CardContent>
            {isFollowUpsLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="size-8 animate-spin text-muted-foreground" />
              </div>
            ) : followUpsData?.data && followUpsData.data.length > 0 ? (
              <div className="space-y-4">
                {followUpsData.data.map((followUp) => (
                  <div
                    key={followUp.id}
                    className="border border-border rounded-lg p-4 hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="px-2 py-1 rounded text-xs font-medium bg-primary/10 text-primary">
                            {followUp.action_type === 'call' ? 'Appel' :
                             followUp.action_type === 'email' ? 'Email' :
                             followUp.action_type === 'visit' ? 'Visite' :
                             followUp.action_type === 'meeting' ? 'Réunion' : 'Autre'}
                          </span>
                          {followUp.is_completed && (
                            <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              ✓ Terminé
                            </span>
                          )}
                        </div>
                        {followUp.due_date && (
                          <p className="text-sm text-muted-foreground mt-1">
                            Échéance: {new Date(followUp.due_date).toLocaleDateString('fr-FR', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                            })}
                          </p>
                        )}
                        {followUp.completed_at && (
                          <p className="text-xs text-green-600 mt-1">
                            Complété le {new Date(followUp.completed_at).toLocaleDateString('fr-FR', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                            })}
                          </p>
                        )}
                      </div>
                      {!followUp.is_completed && followUp.due_date && new Date(followUp.due_date) < new Date() && (
                        <span className="px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800 whitespace-nowrap">
                          En retard
                        </span>
                      )}
                    </div>
                    {followUp.notes && (
                      <p className="text-sm text-muted-foreground mt-2 whitespace-pre-wrap">{followUp.notes}</p>
                    )}
                    <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground">
                      <span>
                        Créé le {new Date(followUp.created_at).toLocaleDateString('fr-FR')}
                      </span>
                      {followUp.visit_id && (
                        <>
                          <span>•</span>
                          <span>Lié à une visite</span>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground">Aucun suivi pour ce client</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === 'history' && (
        <ClientHistoryTimeline
          visits={visitsData?.data || []}
          reports={reports || []}
          followUps={followUpsData?.data || []}
          isLoading={isVisitsLoading || isFollowUpsLoading || isReportsLoading}
        />
      )}

      {/* Edit Modal */}
      <ClientFormModal
        open={isEditModalOpen}
        onOpenChange={setIsEditModalOpen}
        mode="edit"
        client={client}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer le client "{client.name}" ? Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteClient.isPending && <Loader2 className="size-4 animate-spin mr-2" />}
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
