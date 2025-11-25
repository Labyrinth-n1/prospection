import { useState } from 'react';
import { useFollowUps } from '@/presentation/hooks/use-follow-ups';
import { useUserOptions } from '@/presentation/hooks/use-select-options';
import { FollowUpListParams } from '@/domain/types/follow-up.types';
import { FollowUpActionType, FollowUp } from '@/domain/entities/follow-up.entity';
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

import { Plus, Search, Loader2, CheckCircle, Clock, Calendar } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { FollowUpFormModal } from '../../components/follow-ups/FollowUpFormModal';
import { FollowUpDetailModal } from '../../components/follow-ups/FollowUpDetailModal';
import { FollowUpActions } from '../../components/follow-ups/FollowUpActions';
import { UpcomingActionsWidget } from '../../components/follow-ups/UpcomingActionsWidget';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useCan } from '@/presentation/hooks/use-can';

export function FollowUpsListPage() {
  const can = useCan();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingFollowUp, setEditingFollowUp] = useState<number | null>(null);
  const [selectedFollowUp, setSelectedFollowUp] = useState<FollowUp | null>(null);
  const [params, setParams] = useState<FollowUpListParams>({
    page: 1,
    per_page: 10,
    search: '',
    is_completed: undefined,
    action_type: undefined,
    created_by: undefined,
    from_date: undefined,
    to_date: undefined,
  });

  const { data, isLoading, isError, error } = useFollowUps(params);
  const { data: userOptions } = useUserOptions(true);

  const handleSearch = (value: string) => {
    setParams((prev) => ({ ...prev, search: value, page: 1 }));
  };

  const handleStatusFilter = (isCompleted: boolean | undefined) => {
    setParams((prev) => ({ ...prev, is_completed: isCompleted, page: 1 }));
  };

  const handleActionTypeFilter = (actionType: FollowUpActionType | undefined) => {
    setParams((prev) => ({ ...prev, action_type: actionType, page: 1 }));
  };

  const handleCreatedByFilter = (userId: number | undefined) => {
    setParams((prev) => ({ ...prev, created_by: userId, page: 1 }));
  };

  const handlePageChange = (page: number) => {
    setParams((prev) => ({ ...prev, page }));
  };

  const getActionTypeColor = (code: string): string => {
    const colors: Record<string, string> = {
      call: 'bg-blue-100 text-blue-700',
      email: 'bg-purple-100 text-purple-700',
      visit: 'bg-green-100 text-green-700',
      meeting: 'bg-orange-100 text-orange-700',
      other: 'bg-gray-100 text-gray-700',
    };
    return colors[code] || 'bg-gray-100 text-gray-700';
  };

  const getFollowupableLabel = (followupable: FollowUp['followupable']): string => {
    if (followupable.type === 'client' && followupable.data?.name) {
      return followupable.data.name;
    }
    if (followupable.type === 'visit' && followupable.data?.reference) {
      return `Visite ${followupable.data.reference}`;
    }
    if (followupable.type === 'contract' && followupable.data?.reference) {
      return `Contrat ${followupable.data.reference}`;
    }
    return `${followupable.type} #${followupable.id}`;
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '-';
    try {
      return format(new Date(dateString), 'dd MMM yyyy', { locale: fr });
    } catch {
      return dateString;
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Actions de suivi</h1>
          <p className="text-muted-foreground mt-1">Gérez vos actions commerciales</p>
        </div>
        <Button onClick={() => setIsCreateModalOpen(true)}>
          <Plus className="size-4" />
          Nouvelle Action
        </Button>
      </div>

      {/* Stats Cards */}
      {data && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total</p>
                  <p className="text-2xl font-bold">{data.meta.total}</p>
                </div>
                <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
                  <CheckCircle className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">En attente</p>
                  <p className="text-2xl font-bold text-orange-600">
                    {data.data.filter(f => f.next_action && !f.next_action.is_due).length}
                  </p>
                </div>
                <div className="h-12 w-12 rounded-full bg-orange-100 flex items-center justify-center">
                  <Clock className="h-6 w-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">En retard</p>
                  <p className="text-2xl font-bold text-red-600">
                    {data.data.filter(f => f.next_action?.is_due).length}
                  </p>
                </div>
                <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center">
                  <Calendar className="h-6 w-6 text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Upcoming Actions Widget */}
      <UpcomingActionsWidget />

      {/* Filters Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-4">
            {/* Search and User Filter Row */}
            <div className="flex flex-col md:flex-row gap-3">
              {/* Search */}
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <Input
                    placeholder="Rechercher des actions..."
                    value={params.search || ''}
                    onChange={(e) => handleSearch(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>

              {/* Created By Filter */}
              {can.viewAllData && (
                <div className="w-full md:w-64">
                  <Select
                    value={params.created_by?.toString() || 'all'}
                    onValueChange={(value) =>
                      handleCreatedByFilter(value === 'all' ? undefined : parseInt(value))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Créé par" />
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

            {/* Compact Filters Row */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-muted-foreground mr-2">Filtres:</span>
              
              {/* Status Filter */}
              <div className="flex gap-1">
                <Button
                  variant={params.is_completed === undefined ? 'primary' : 'outline'}
                  size="sm"
                  className="h-8"
                  onClick={() => handleStatusFilter(undefined)}
                >
                  Toutes
                </Button>
                <Button
                  variant={params.is_completed === false ? 'primary' : 'outline'}
                  size="sm"
                  className="h-8"
                  onClick={() => handleStatusFilter(false)}
                >
                  <Clock className="size-3 mr-1" />
                  En attente
                </Button>
                <Button
                  variant={params.is_completed === true ? 'primary' : 'outline'}
                  size="sm"
                  className="h-8"
                  onClick={() => handleStatusFilter(true)}
                >
                  <CheckCircle className="size-3 mr-1" />
                  Terminées
                </Button>
              </div>

              <div className="h-6 w-px bg-border mx-1" />

              {/* Action Type Filter */}
              <div className="flex gap-1">
                <Button
                  variant={params.action_type === undefined ? 'primary' : 'outline'}
                  size="sm"
                  className="h-8 text-xs"
                  onClick={() => handleActionTypeFilter(undefined)}
                >
                  Tous
                </Button>
                <Button
                  variant={params.action_type === 'call' ? 'primary' : 'outline'}
                  size="sm"
                  className="h-8 text-xs"
                  onClick={() => handleActionTypeFilter('call')}
                >
                  📞 Appel
                </Button>
                <Button
                  variant={params.action_type === 'email' ? 'primary' : 'outline'}
                  size="sm"
                  className="h-8 text-xs"
                  onClick={() => handleActionTypeFilter('email')}
                >
                  ✉️ Email
                </Button>
                <Button
                  variant={params.action_type === 'visit' ? 'primary' : 'outline'}
                  size="sm"
                  className="h-8 text-xs"
                  onClick={() => handleActionTypeFilter('visit')}
                >
                  🏢 Visite
                </Button>
                <Button
                  variant={params.action_type === 'meeting' ? 'primary' : 'outline'}
                  size="sm"
                  className="h-8 text-xs"
                  onClick={() => handleActionTypeFilter('meeting')}
                >
                  👥 Réunion
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table Card */}
      <Card>
        <CardHeader>
          <CardTitle>
            {data?.meta.total ? `${data.meta.total} Actions` : 'Actions'}
          </CardTitle>
          <CardToolbar>
            {isLoading && <Loader2 className="size-4 animate-spin text-muted-foreground" />}
          </CardToolbar>
        </CardHeader>
        <CardContent className="p-0">
          {isError && (
            <div className="p-6 text-center text-destructive">
              <p>Erreur lors du chargement des actions: {error?.message}</p>
            </div>
          )}

          {!isLoading && !isError && data?.data.length === 0 && (
            <div className="p-12 text-center">
              <p className="text-muted-foreground mb-4">Aucune action trouvée</p>
              <Button onClick={() => setIsCreateModalOpen(true)}>
                <Plus className="size-4" />
                Créer votre première action
              </Button>
            </div>
          )}

          {!isLoading && !isError && data && data.data.length > 0 && (
            <>
              <div className="divide-y divide-border">
                {data.data.map((followUp) => (
                  <div
                    key={followUp.id}
                    className="p-4 hover:bg-muted/50 cursor-pointer transition-colors"
                    onClick={() => setSelectedFollowUp(followUp)}
                  >
                    <div className="flex items-start justify-between gap-4">
                      {/* Left Section - Main Info */}
                      <div className="flex-1 space-y-3">
                        {/* Header Row */}
                        <div className="flex items-center gap-3 flex-wrap">
                          <Badge className={getActionTypeColor(followUp.action_type.code)}>
                            {followUp.action_type.label}
                          </Badge>
                          {followUp.next_action ? (
                            followUp.next_action.is_due ? (
                              <Badge variant="destructive" className="text-xs">
                                ⚠️ En retard
                              </Badge>
                            ) : (
                              <Badge variant="secondary" className="text-xs">
                                <Clock className="size-3 mr-1" />
                                Planifié
                              </Badge>
                            )
                          ) : (
                            <Badge variant="success" className="text-xs">
                              <CheckCircle className="size-3 mr-1" />
                              Terminé
                            </Badge>
                          )}
                        </div>

                        {/* Entity Info */}
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-base">
                            {getFollowupableLabel(followUp.followupable)}
                          </span>
                          <span className="text-xs text-muted-foreground px-2 py-0.5 bg-muted rounded capitalize">
                            {followUp.followupable.type}
                          </span>
                        </div>

                        {/* Notes */}
                        {followUp.notes && (
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {followUp.notes}
                          </p>
                        )}

                        {/* Meta Info Row */}
                        <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
                          <div className="flex items-center gap-1">
                            <svg className="size-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                            <span>{followUp.created_by.name}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="size-3" />
                            <span>Créé le {formatDate(followUp.created_at)}</span>
                          </div>
                          {followUp.next_action && (
                            <div className="flex items-center gap-1 font-medium text-orange-600">
                              <Calendar className="size-3" />
                              <span>
                                Prochaine action: {formatDate(followUp.next_action.date)}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Right Section - Actions */}
                      <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                        <FollowUpActions followUp={followUp} showCreateNext={true} />
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingFollowUp(followUp.id)}
                        >
                          Modifier
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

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

      {/* Detail Modal */}
      <FollowUpDetailModal
        followUp={selectedFollowUp}
        open={!!selectedFollowUp}
        onOpenChange={(open) => !open && setSelectedFollowUp(null)}
      />

      {/* Create/Edit Follow-up Modal */}
      <FollowUpFormModal
        open={isCreateModalOpen || editingFollowUp !== null}
        onOpenChange={(open) => {
          if (!open) {
            setIsCreateModalOpen(false);
            setEditingFollowUp(null);
          }
        }}
        mode={editingFollowUp ? 'edit' : 'create'}
        followUpId={editingFollowUp || undefined}
      />
    </div>
  );
}
