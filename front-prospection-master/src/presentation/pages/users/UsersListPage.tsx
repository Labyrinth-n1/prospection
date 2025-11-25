/**
 * Users List Page
 * Page for displaying and managing users
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  useUsers,
  useDeleteUser,
  useToggleUserActive,
  useUserStats,
  useBulkActivateUsers,
  useBulkDeactivateUsers,
  useBulkAssignRoles,
  useExportUsers,
  useRolesList,
} from '@/presentation/hooks/use-users';
import { useCan } from '@/presentation/hooks/use-can';
import { PermissionGate } from '@/presentation/components/common/PermissionGate';
import { UserFormModal } from '@/presentation/components/users/UserFormModal';
import type { UserListParams, UserResource } from '@/domain/types/user.types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Plus, Search, Loader2, Edit, Trash2, Power, Users as UsersIcon, Download, CheckSquare } from 'lucide-react';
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

export function UsersListPage() {
  const navigate = useNavigate();
  const can = useCan();
  const [params, setParams] = useState<UserListParams>({
    page: 1,
    per_page: 15,
    search: '',
  });
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<number | null>(null);
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [userToEdit, setUserToEdit] = useState<UserResource | null>(null);
  const [selectedUsers, setSelectedUsers] = useState<number[]>([]);
  const [bulkRolesDialogOpen, setBulkRolesDialogOpen] = useState(false);
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);

  const { data, isLoading, isError, error } = useUsers(params);
  const { data: stats } = useUserStats();
  const { data: rolesList } = useRolesList();
  const deleteUser = useDeleteUser();
  const toggleActive = useToggleUserActive();
  const bulkActivate = useBulkActivateUsers();
  const bulkDeactivate = useBulkDeactivateUsers();
  const bulkAssignRoles = useBulkAssignRoles();
  const exportUsers = useExportUsers();

  const handleSearch = (value: string) => {
    setParams((prev) => ({ ...prev, search: value, page: 1 }));
  };

  const handleDelete = async () => {
    if (userToDelete) {
      await deleteUser.mutateAsync(userToDelete);
      setDeleteDialogOpen(false);
      setUserToDelete(null);
    }
  };

  const handleToggleActive = async (id: number) => {
    await toggleActive.mutateAsync(id);
  };

  const openDeleteDialog = (id: number) => {
    setUserToDelete(id);
    setDeleteDialogOpen(true);
  };

  const openCreateModal = () => {
    setUserToEdit(null);
    setFormModalOpen(true);
  };

  const openEditModal = (user: UserResource) => {
    setUserToEdit(user);
    setFormModalOpen(true);
  };

  const toggleUserSelection = (userId: number) => {
    setSelectedUsers((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const toggleAllUsers = () => {
    if (selectedUsers.length === data?.data.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(data?.data.map((user) => user.id) || []);
    }
  };

  const handleBulkActivate = async () => {
    await bulkActivate.mutateAsync(selectedUsers);
    setSelectedUsers([]);
  };

  const handleBulkDeactivate = async () => {
    await bulkDeactivate.mutateAsync(selectedUsers);
    setSelectedUsers([]);
  };

  const handleBulkAssignRoles = async () => {
    await bulkAssignRoles.mutateAsync({ userIds: selectedUsers, roles: selectedRoles });
    setSelectedUsers([]);
    setSelectedRoles([]);
    setBulkRolesDialogOpen(false);
  };

  const handleExport = async () => {
    await exportUsers.mutateAsync(params);
  };

  const toggleRoleSelection = (roleName: string) => {
    setSelectedRoles((prev) =>
      prev.includes(roleName) ? prev.filter((r) => r !== roleName) : [...prev, roleName]
    );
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

  if (isError) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center text-red-500">
          Erreur: {error?.message || 'Une erreur est survenue'}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Utilisateurs</h1>
          <p className="text-muted-foreground mt-1">Gérez les utilisateurs du système</p>
          {selectedUsers.length > 0 && (
            <p className="text-sm text-blue-600 mt-1">
              {selectedUsers.length} utilisateur(s) sélectionné(s)
            </p>
          )}
        </div>
        <div className="flex gap-2">
          {selectedUsers.length > 0 && (
            <PermissionGate permissions="manage-users">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline">
                    <CheckSquare className="size-4 mr-2" />
                    Actions groupées
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={handleBulkActivate}>
                    <Power className="size-4 mr-2" />
                    Activer
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleBulkDeactivate}>
                    <Power className="size-4 mr-2" />
                    Désactiver
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setBulkRolesDialogOpen(true)}>
                    <UsersIcon className="size-4 mr-2" />
                    Assigner des rôles
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </PermissionGate>
          )}
          <Button variant="outline" onClick={handleExport}>
            <Download className="size-4 mr-2" />
            Exporter CSV
          </Button>
          <PermissionGate permissions="create-user">
            <Button onClick={openCreateModal} disabled={!can.createUser}>
              <Plus className="size-4" />
              Nouvel Utilisateur
            </Button>
          </PermissionGate>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Utilisateurs</p>
                  <p className="text-2xl font-bold">{stats.total_users}</p>
                </div>
                <UsersIcon className="size-8 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Actifs</p>
                  <p className="text-2xl font-bold text-green-600">{stats.active_users}</p>
                </div>
                <div className="size-8 rounded-full bg-green-100 flex items-center justify-center">
                  <Power className="size-4 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Managers</p>
                  <p className="text-2xl font-bold text-blue-600">{stats.managers_count}</p>
                </div>
                <div className="size-8 rounded-full bg-blue-100 flex items-center justify-center">
                  <UsersIcon className="size-4 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Agents</p>
                  <p className="text-2xl font-bold text-purple-600">{stats.agents_count}</p>
                </div>
                <div className="size-8 rounded-full bg-purple-100 flex items-center justify-center">
                  <UsersIcon className="size-4 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher par nom ou email..."
                  value={params.search || ''}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <Checkbox
                    checked={selectedUsers.length === data?.data.length && data?.data.length > 0}
                    onCheckedChange={toggleAllUsers}
                  />
                </TableHead>
                <TableHead>Nom</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Rôles</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Dernière connexion</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data?.data.map((user) => (
                <TableRow key={user.id} className="hover:bg-muted/50">
                  <TableCell>
                    <Checkbox
                      checked={selectedUsers.includes(user.id)}
                      onCheckedChange={() => toggleUserSelection(user.id)}
                    />
                  </TableCell>
                  <TableCell className="font-medium">{user.name}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    <div className="flex gap-1 flex-wrap">
                      {user.roles?.map((role) => (
                        <span
                          key={role.id}
                          className="px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800"
                        >
                          {role.name}
                        </span>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <span
                      className={`px-2 py-1 rounded-full text-xs ${
                        user.is_active
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {user.is_active ? 'Actif' : 'Inactif'}
                    </span>
                  </TableCell>
                  <TableCell>
                    {user.last_login_at
                      ? new Date(user.last_login_at).toLocaleDateString('fr-FR')
                      : 'Jamais'}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate(`/users/${user.id}`)}
                        title="Voir détails"
                      >
                        <Edit className="size-4" />
                      </Button>
                      <PermissionGate permissions="edit-user">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEditModal(user)}
                          disabled={!can.editUser}
                          title="Modifier"
                        >
                          <Edit className="size-4" />
                        </Button>
                      </PermissionGate>
                      <PermissionGate permissions="manage-users">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleToggleActive(user.id)}
                          disabled={!can.manageUsers}
                          title={user.is_active ? 'Désactiver' : 'Activer'}
                        >
                          <Power className="size-4" />
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => openDeleteDialog(user.id)}
                          disabled={!can.deleteUser}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </PermissionGate>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Pagination */}
      {data?.meta && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            Page {data.meta.current_page} sur {data.meta.last_page} ({data.meta.total}{' '}
            utilisateurs)
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={data.meta.current_page === 1}
              onClick={() => setParams((prev) => ({ ...prev, page: (prev.page || 1) - 1 }))}
            >
              Précédent
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={data.meta.current_page === data.meta.last_page}
              onClick={() => setParams((prev) => ({ ...prev, page: (prev.page || 1) + 1 }))}
            >
              Suivant
            </Button>
          </div>
        </div>
      )}

      {/* User Form Modal */}
      <UserFormModal
        open={formModalOpen}
        onOpenChange={setFormModalOpen}
        user={userToEdit}
        onSuccess={() => {
          // Refresh the list
          setParams((prev) => ({ ...prev }));
        }}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer cet utilisateur ? Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Bulk Roles Assignment Dialog */}
      <Dialog open={bulkRolesDialogOpen} onOpenChange={setBulkRolesDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assigner des rôles</DialogTitle>
            <DialogDescription>
              Sélectionnez les rôles à assigner aux {selectedUsers.length} utilisateur(s)
              sélectionné(s)
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {rolesList?.map((role) => (
              <div key={role.id} className="flex items-center space-x-2">
                <Checkbox
                  id={`role-${role.id}`}
                  checked={selectedRoles.includes(role.name)}
                  onCheckedChange={() => toggleRoleSelection(role.name)}
                />
                <Label htmlFor={`role-${role.id}`} className="cursor-pointer">
                  {role.name}
                </Label>
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBulkRolesDialogOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleBulkAssignRoles} disabled={selectedRoles.length === 0}>
              Assigner
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
