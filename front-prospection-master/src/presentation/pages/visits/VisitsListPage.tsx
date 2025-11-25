import { useState } from 'react';
import { useVisits } from '@/presentation/hooks/use-visits';
import { useUserOptions } from '@/presentation/hooks/use-select-options';
import { VisitListParams } from '@/domain/types/visit.types';
import { VisitStatus } from '@/domain/entities/visit.entity';
import { Card, CardContent, CardHeader, CardTitle, CardToolbar } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Search, Loader2, Calendar } from 'lucide-react';
import { VisitStatusBadge } from '@/presentation/components/visits/VisitStatusBadge';
import { VisitFormModal } from '@/presentation/components/visits/VisitFormModal';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useCan } from '@/presentation/hooks/use-can';
import { PermissionGate } from '@/presentation/components/common/PermissionGate';

export function VisitsListPage() {
  const navigate = useNavigate();
  const can = useCan();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [params, setParams] = useState<VisitListParams>({
    page: 1,
    per_page: 10,
    search: '',
    status: undefined,
    from_date: undefined,
    to_date: undefined,
    assigned_to: undefined,
    lead_user_id: undefined,
  });

  const { data, isLoading, isError, error } = useVisits(params);
  const { data: userOptions } = useUserOptions(true);

  const handleSearch = (value: string) => {
    setParams((prev) => ({ ...prev, search: value, page: 1 }));
  };

  const handleStatusFilter = (status: VisitStatus | undefined) => {
    setParams((prev) => ({ ...prev, status, page: 1 }));
  };

  const handleAssignedToFilter = (userId: number | undefined) => {
    setParams((prev) => ({ ...prev, assigned_to: userId, page: 1 }));
  };

  const handleLeadUserFilter = (userId: number | undefined) => {
    setParams((prev) => ({ ...prev, lead_user_id: userId, page: 1 }));
  };

  const handlePageChange = (page: number) => {
    setParams((prev) => ({ ...prev, page }));
  };

  const handleRowClick = (visitId: number) => {
    navigate(`/visits/${visitId}`);
  };

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'dd MMM yyyy HH:mm', { locale: fr });
    } catch {
      return dateString;
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Visites</h1>
          <p className="text-muted-foreground mt-1">Gérez vos rendez-vous commerciaux</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate('/visits/calendar')}>
            <Calendar className="size-4" />
            Vue Calendrier
          </Button>
          <PermissionGate permissions="create-visit">
            <Button onClick={() => setIsCreateModalOpen(true)} disabled={!can.createVisit}>
              <Plus className="size-4" />
              Nouvelle Visite
            </Button>
          </PermissionGate>
        </div>
      </div>

      {/* Filters Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4">
            {/* Search and User Filters Row */}
            <div className="flex flex-col md:flex-row gap-4">
              {/* Search */}
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <Input
                    placeholder="Rechercher des visites..."
                    value={params.search || ''}
                    onChange={(e) => handleSearch(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>

              {/* Assigned To Filter */}
              {can.viewAllData && (
                <div className="w-full md:w-64">
                  <Select
                    value={params.assigned_to?.toString() || 'all'}
                    onValueChange={(value) =>
                      handleAssignedToFilter(value === 'all' ? undefined : parseInt(value))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Assigné à" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous les participants</SelectItem>
                      {userOptions?.map((user) => (
                        <SelectItem key={user.value} value={user.value.toString()}>
                          {user.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Lead User Filter */}
              {can.viewAllData && (
                <div className="w-full md:w-64">
                  <Select
                    value={params.lead_user_id?.toString() || 'all'}
                    onValueChange={(value) =>
                      handleLeadUserFilter(value === 'all' ? undefined : parseInt(value))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Responsable" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous les responsables</SelectItem>
                      {userOptions?.map((user) => (
                        <SelectItem key={user.value} value={user.value.toString()}>
                          {user.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            {/* Status Filter */}
            <div className="flex flex-wrap gap-2">
              <Button
                variant={params.status === undefined ? 'primary' : 'outline'}
                size="sm"
                onClick={() => handleStatusFilter(undefined)}
              >
                Toutes
              </Button>
              <Button
                variant={params.status === 'PLANNED' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => handleStatusFilter('PLANNED')}
              >
                Planifiées
              </Button>
              <Button
                variant={params.status === 'CLOSED' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => handleStatusFilter('CLOSED')}
              >
                Terminées
              </Button>
              <Button
                variant={params.status === 'CANCELLED' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => handleStatusFilter('CANCELLED')}
              >
                Annulées
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table Card */}
      <Card>
        <CardHeader>
          <CardTitle>
            {data?.meta.total ? `${data.meta.total} Visites` : 'Visites'}
          </CardTitle>
          <CardToolbar>
            {isLoading && <Loader2 className="size-4 animate-spin text-muted-foreground" />}
          </CardToolbar>
        </CardHeader>
        <CardContent className="p-0">
          {isError && (
            <div className="p-6 text-center text-destructive">
              <p>Erreur lors du chargement des visites: {error?.message}</p>
            </div>
          )}

          {!isLoading && !isError && data?.data.length === 0 && (
            <div className="p-12 text-center">
              <p className="text-muted-foreground mb-4">Aucune visite trouvée</p>
              <Button onClick={() => setIsCreateModalOpen(true)}>
                <Plus className="size-4" />
                Créer votre première visite
              </Button>
            </div>
          )}

          {!isLoading && !isError && data && data.data.length > 0 && (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date prévue</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Motif</TableHead>
                    <TableHead>Responsable</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.data.map((visit) => (
                    <TableRow
                      key={visit.id}
                      onClick={() => handleRowClick(visit.id)}
                      className="cursor-pointer"
                    >
                      <TableCell className="font-medium">
                        {formatDate(visit.scheduled_at)}
                      </TableCell>
                      <TableCell>Client #{visit.client_id}</TableCell>
                      <TableCell>
                        <VisitStatusBadge status={visit.status} />
                      </TableCell>
                      <TableCell>{visit.reason || '-'}</TableCell>
                      <TableCell>
                        {visit.lead_user_id ? `User #${visit.lead_user_id}` : '-'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination */}
              {data.meta.last_page > 1 && (
                <div className="flex items-center justify-between px-6 py-4 border-t border-border">
                  <div className="text-sm text-muted-foreground">
                    Affichage de {data.meta.from} à {data.meta.to} sur {data.meta.total} résultats
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(data.meta.current_page - 1)}
                      disabled={data.meta.current_page === 1}
                    >
                      Précédent
                    </Button>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: data.meta.last_page }, (_, i) => i + 1)
                        .filter((page) => {
                          const current = data.meta.current_page;
                          return page === 1 || page === data.meta.last_page || Math.abs(page - current) <= 1;
                        })
                        .map((page, index, array) => {
                          const prevPage = array[index - 1];
                          const showEllipsis = prevPage && page - prevPage > 1;
                          return (
                            <div key={page} className="flex items-center gap-1">
                              {showEllipsis && <span className="px-2">...</span>}
                              <Button
                                variant={page === data.meta.current_page ? 'primary' : 'outline'}
                                size="sm"
                                onClick={() => handlePageChange(page)}
                              >
                                {page}
                              </Button>
                            </div>
                          );
                        })}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(data.meta.current_page + 1)}
                      disabled={data.meta.current_page === data.meta.last_page}
                    >
                      Suivant
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Create Visit Modal */}
      <VisitFormModal
        open={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
        mode="create"
      />
    </div>
  );
}
