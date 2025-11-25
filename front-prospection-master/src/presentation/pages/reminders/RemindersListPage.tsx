/**
 * RemindersListPage Component
 * Displays a paginated list of reminders with filters
 */

import { useState } from 'react';
import { useReminders } from '@/presentation/hooks/use-reminders';
import { ReminderListParams } from '@/domain/types/reminder.types';
import { Card, CardContent, CardHeader, CardTitle, CardToolbar } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Search, Loader2, CheckCircle, Clock, Calendar, Link as LinkIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { ReminderFormModal } from '@/presentation/components/reminders/ReminderFormModal';
import { ReminderActions } from '@/presentation/components/reminders/ReminderActions';
import { DueRemindersWidget } from '@/presentation/components/dashboard/DueRemindersWidget';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export function RemindersListPage() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingReminder, setEditingReminder] = useState<number | null>(null);
  const [params, setParams] = useState<ReminderListParams>({
    page: 1,
    per_page: 10,
    search: '',
    is_done: undefined,
    client_id: undefined,
    visit_id: undefined,
    from_date: undefined,
    to_date: undefined,
  });

  const { data, isLoading, isError, error } = useReminders(params);

  const handleSearch = (value: string) => {
    setParams((prev) => ({ ...prev, search: value, page: 1 }));
  };

  const handleStatusFilter = (isDone: boolean | undefined) => {
    setParams((prev) => ({ ...prev, is_done: isDone, page: 1 }));
  };

  const handleEntityFilter = (filterType: 'all' | 'client' | 'visit' | 'personal') => {
    if (filterType === 'all') {
      setParams((prev) => ({ ...prev, client_id: undefined, visit_id: undefined, page: 1 }));
    } else if (filterType === 'personal') {
      // Personal reminders have no client_id and no visit_id
      // We'll need to handle this on the backend, for now just clear filters
      setParams((prev) => ({ ...prev, client_id: undefined, visit_id: undefined, page: 1 }));
    }
    // For client and visit specific filters, we'd need additional UI
  };

  const handlePageChange = (page: number) => {
    setParams((prev) => ({ ...prev, page }));
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '-';
    try {
      return format(new Date(dateString), 'dd MMM yyyy HH:mm', { locale: fr });
    } catch {
      return dateString;
    }
  };

  const getLinkedEntityBadge = (reminder: any) => {
    if (reminder.visit_id) {
      return (
        <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
          <LinkIcon className="size-3 mr-1" />
          Visite #{reminder.visit_id}
        </Badge>
      );
    }
    if (reminder.client_id) {
      return (
        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
          <LinkIcon className="size-3 mr-1" />
          Client #{reminder.client_id}
        </Badge>
      );
    }
    return (
      <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-200">
        Personnel
      </Badge>
    );
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Rappels</h1>
          <p className="text-muted-foreground mt-1">Gérez vos rappels et alertes</p>
        </div>
        <Button onClick={() => setIsCreateModalOpen(true)}>
          <Plus className="size-4" />
          Nouveau Rappel
        </Button>
      </div>

      {/* Due Reminders Widget */}
      <DueRemindersWidget />

      {/* Filters Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher des rappels..."
                  value={params.search || ''}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            {/* Status Filter */}
            <div className="flex gap-2">
              <Button
                variant={params.is_done === undefined ? 'primary' : 'outline'}
                size="sm"
                onClick={() => handleStatusFilter(undefined)}
              >
                Tous
              </Button>
              <Button
                variant={params.is_done === false ? 'primary' : 'outline'}
                size="sm"
                onClick={() => handleStatusFilter(false)}
              >
                <Clock className="size-4" />
                Actifs
              </Button>
              <Button
                variant={params.is_done === true ? 'primary' : 'outline'}
                size="sm"
                onClick={() => handleStatusFilter(true)}
              >
                <CheckCircle className="size-4" />
                Terminés
              </Button>
            </div>

            {/* Entity Type Filter */}
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleEntityFilter('all')}
              >
                Tous Types
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table Card */}
      <Card>
        <CardHeader>
          <CardTitle>
            {data?.meta.total ? `${data.meta.total} Rappels` : 'Rappels'}
          </CardTitle>
          <CardToolbar>
            {isLoading && <Loader2 className="size-4 animate-spin text-muted-foreground" />}
          </CardToolbar>
        </CardHeader>
        <CardContent className="p-0">
          {isError && (
            <div className="p-6 text-center text-destructive">
              <p>Erreur lors du chargement des rappels: {error?.message}</p>
            </div>
          )}

          {!isLoading && !isError && data?.data.length === 0 && (
            <div className="p-12 text-center">
              <p className="text-muted-foreground mb-4">Aucun rappel trouvé</p>
              <Button onClick={() => setIsCreateModalOpen(true)}>
                <Plus className="size-4" />
                Créer votre premier rappel
              </Button>
            </div>
          )}

          {!isLoading && !isError && data && data.data.length > 0 && (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Titre</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Lié à</TableHead>
                    <TableHead>Date du rappel</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.data.map((reminder) => (
                    <TableRow key={reminder.id}>
                      <TableCell className="font-medium">
                        {reminder.title}
                      </TableCell>
                      <TableCell className="max-w-md">
                        <p className="truncate text-muted-foreground">
                          {reminder.description || '-'}
                        </p>
                      </TableCell>
                      <TableCell>
                        {getLinkedEntityBadge(reminder)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Calendar className="size-4 text-muted-foreground" />
                          {formatDate(reminder.remind_at)}
                        </div>
                      </TableCell>
                      <TableCell>
                        {reminder.is_done ? (
                          <Badge variant="success">
                            <CheckCircle className="size-3 mr-1" />
                            Terminé
                          </Badge>
                        ) : (
                          <Badge variant="secondary">
                            <Clock className="size-3 mr-1" />
                            Actif
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <ReminderActions reminder={reminder} />
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setEditingReminder(reminder.id)}
                          >
                            Modifier
                          </Button>
                        </div>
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

      {/* Create/Edit Reminder Modal */}
      <ReminderFormModal
        open={isCreateModalOpen || editingReminder !== null}
        onOpenChange={(open) => {
          if (!open) {
            setIsCreateModalOpen(false);
            setEditingReminder(null);
          }
        }}
        mode={editingReminder ? 'edit' : 'create'}
        reminderId={editingReminder || undefined}
      />
    </div>
  );
}
