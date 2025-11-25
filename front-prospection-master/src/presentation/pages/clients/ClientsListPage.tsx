import { useState, useEffect } from 'react';
import { useClients } from '@/presentation/hooks/use-clients';
import { useUserOptions } from '@/presentation/hooks/use-select-options';
import { ClientListParams } from '@/domain/types/client.types';
import { ClientStatus, ClientType } from '@/domain/entities/client.entity';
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
import { Plus, Search, Loader2 } from 'lucide-react';
import { ClientStatusBadge } from '../../components/clients/ClientStatusBadge';
import { ClientFormModal } from '../../components/clients/ClientFormModal';
import { ClientActions } from '../../components/clients/ClientActions';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getClientTypeLabel } from '@/presentation/utils/client.utils';
import { useCan } from '@/presentation/hooks/use-can';

export function ClientsListPage() {
  const navigate = useNavigate();
  const can = useCan();
  const [searchParams] = useSearchParams();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  
  // Initialize params from URL
  const initialStatus = searchParams.get('status') as ClientStatus | null;
  const initialType = searchParams.get('type') as ClientType | null;
  
  const [params, setParams] = useState<ClientListParams>({
    page: 1,
    per_page: 10,
    search: '',
    status: initialStatus || undefined,
    type: initialType || undefined,
    assigned_to: undefined,
  });

  // Update params when URL changes
  useEffect(() => {
    const urlStatus = searchParams.get('status') as ClientStatus | null;
    const urlType = searchParams.get('type') as ClientType | null;
    
    setParams((prev) => ({
      ...prev,
      status: urlStatus || undefined,
      type: urlType || undefined,
      page: 1,
    }));
  }, [searchParams]);

  const { data, isLoading, isError, error } = useClients(params);
  const { data: userOptions } = useUserOptions(true);

  const handleSearch = (value: string) => {
    setParams((prev) => ({ ...prev, search: value, page: 1 }));
  };

  const handleStatusFilter = (status: ClientStatus | undefined) => {
    setParams((prev) => ({ ...prev, status, page: 1 }));
  };

  const handleTypeFilter = (type: ClientType | undefined) => {
    setParams((prev) => ({ ...prev, type, page: 1 }));
  };

  const handleAssignedToFilter = (userId: number | undefined) => {
    setParams((prev) => ({ ...prev, assigned_to: userId, page: 1 }));
  };

  const handlePageChange = (page: number) => {
    setParams((prev) => ({ ...prev, page }));
  };

  const handleRowClick = (clientId: number) => {
    navigate(`/clients/${clientId}`);
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Clients</h1>
          <p className="text-muted-foreground mt-1">Gérez vos clients et prospects</p>
        </div>
        <Button onClick={() => setIsCreateModalOpen(true)}>
          <Plus className="size-4 mr-2" />
          Nouveau Client
        </Button>
      </div>

      {/* Filters Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4">
            {/* Search and User Filter Row */}
            <div className="flex flex-col md:flex-row gap-4">
              {/* Search */}
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <Input
                    placeholder="Rechercher des clients..."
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
                      <SelectItem value="all">Tous les utilisateurs</SelectItem>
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
                Tous
              </Button>
              <Button
                variant={params.status === 'PROSPECT' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => handleStatusFilter('PROSPECT')}
              >
                Prospects
              </Button>
              <Button
                variant={params.status === 'ACTIVE' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => handleStatusFilter('ACTIVE')}
              >
                Actifs
              </Button>
              <Button
                variant={params.status === 'INACTIVE' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => handleStatusFilter('INACTIVE')}
              >
                Inactifs
              </Button>
              <Button
                variant={params.status === 'LOST' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => handleStatusFilter('LOST')}
              >
                Perdus
              </Button>
            </div>

            {/* Type Filter */}
            <div className="flex flex-wrap gap-2">
              <Button
                variant={params.type === undefined ? 'primary' : 'outline'}
                size="sm"
                onClick={() => handleTypeFilter(undefined)}
              >
                Tous Types
              </Button>
              <Button
                variant={params.type === 'INDIVIDUAL' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => handleTypeFilter('INDIVIDUAL')}
              >
                Particulier
              </Button>
              <Button
                variant={params.type === 'COMPANY' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => handleTypeFilter('COMPANY')}
              >
                Entreprise
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table Card */}
      <Card>
        <CardHeader>
          <CardTitle>
            {data?.meta.total ? `${data.meta.total} Clients` : 'Clients'}
          </CardTitle>
          <CardToolbar>
            {isLoading && <Loader2 className="size-4 animate-spin text-muted-foreground" />}
          </CardToolbar>
        </CardHeader>
        <CardContent className="p-0">
          {isError && (
            <div className="p-6 text-center text-destructive">
              <p>Erreur lors du chargement des clients: {error?.message}</p>
            </div>
          )}

          {!isLoading && !isError && data?.data.length === 0 && (
            <div className="p-12 text-center">
              <p className="text-muted-foreground mb-4">Aucun client trouvé</p>
              {can.createClient && (
                <Button onClick={() => setIsCreateModalOpen(true)}>
                  <Plus className="size-4 mr-2" />
                  Créer votre premier client
                </Button>
              )}
            </div>
          )}

          {!isLoading && !isError && data && data.data.length > 0 && (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nom</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Téléphone</TableHead>
                    <TableHead>Ville</TableHead>
                    <TableHead className="w-[50px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.data.map((client) => (
                    <TableRow
                      key={client.id}
                      className="cursor-pointer hover:bg-muted/50"
                    >
                      <TableCell className="font-medium" onClick={() => handleRowClick(client.id)}>
                        {client.name}
                      </TableCell>
                      <TableCell onClick={() => handleRowClick(client.id)}>
                        {getClientTypeLabel(client.type)}
                      </TableCell>
                      <TableCell onClick={() => handleRowClick(client.id)}>
                        <ClientStatusBadge status={client.status} />
                      </TableCell>
                      <TableCell onClick={() => handleRowClick(client.id)}>
                        {client.contact_name || '-'}
                      </TableCell>
                      <TableCell onClick={() => handleRowClick(client.id)}>
                        {client.email || '-'}
                      </TableCell>
                      <TableCell onClick={() => handleRowClick(client.id)}>
                        {client.phone || '-'}
                      </TableCell>
                      <TableCell onClick={() => handleRowClick(client.id)}>
                        {client.city || '-'}
                      </TableCell>
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <ClientActions client={client} />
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

      {/* Create Client Modal */}
      <ClientFormModal
        open={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
        mode="create"
      />
    </div>
  );
}
