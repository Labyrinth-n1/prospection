/**
 * User Detail Page
 * Page for displaying detailed user information
 */

import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  useUser,
  useDeleteUser,
  useToggleUserActive,
  useResetUserPassword,
  useUserSubordinates,
} from '@/presentation/hooks/use-users';
import { useCan } from '@/presentation/hooks/use-can';
import { PermissionGate } from '@/presentation/components/common/PermissionGate';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  ArrowLeft,
  Edit,
  Trash2,
  Power,
  Key,
  Loader2,
  Mail,
  Calendar,
  Users as UsersIcon,
  Shield,
  TrendingUp,
} from 'lucide-react';
import { UserFormModal } from '@/presentation/components/users/UserFormModal';
import { UserRolesModal } from '@/presentation/components/users/UserRolesModal';
import { UserActivityTimeline } from '@/presentation/components/users/UserActivityTimeline';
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

export function UserDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const can = useCan();
  const userId = parseInt(id || '0', 10);

  const { data: user, isLoading, isError, error } = useUser(userId, {
    include: 'manager,subordinates,roles,permissions,stats',
  });
  const { data: subordinates } = useUserSubordinates(userId);
  const deleteUser = useDeleteUser();
  const toggleActive = useToggleUserActive();
  const resetPassword = useResetUserPassword();

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [resetPasswordDialogOpen, setResetPasswordDialogOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [rolesModalOpen, setRolesModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'info' | 'roles' | 'team' | 'stats' | 'activity'>('info');

  const handleDelete = async () => {
    await deleteUser.mutateAsync(userId);
    navigate('/users');
  };

  const handleToggleActive = async () => {
    await toggleActive.mutateAsync(userId);
  };

  const handleResetPassword = async () => {
    await resetPassword.mutateAsync(userId);
    setResetPasswordDialogOpen(false);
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

  if (isError || !user) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center text-red-500">
          Erreur: {error?.message || 'Utilisateur non trouvé'}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => navigate('/users')}>
            <ArrowLeft className="size-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">{user.name}</h1>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-sm text-muted-foreground">{user.email}</span>
              <span className="text-muted-foreground">•</span>
              <span
                className={`px-2 py-1 rounded-full text-xs ${
                  user.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}
              >
                {user.is_active ? 'Actif' : 'Inactif'}
              </span>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <PermissionGate permissions="edit-user">
            <Button variant="outline" onClick={() => setEditModalOpen(true)}>
              <Edit className="size-4" />
              Modifier
            </Button>
          </PermissionGate>
          <PermissionGate permissions="manage-users">
            <Button variant="outline" onClick={handleToggleActive} disabled={!can.manageUsers}>
              <Power className="size-4" />
              {user.is_active ? 'Désactiver' : 'Activer'}
            </Button>
            <Button
              variant="outline"
              onClick={() => setResetPasswordDialogOpen(true)}
              disabled={!can.manageUsers}
            >
              <Key className="size-4" />
              Réinitialiser MDP
            </Button>
            <Button
              variant="destructive"
              onClick={() => setDeleteDialogOpen(true)}
              disabled={!can.deleteUser}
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
            onClick={() => setActiveTab('roles')}
            className={`px-4 py-2 border-b-2 transition-colors ${
              activeTab === 'roles'
                ? 'border-primary text-primary font-medium'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            Rôles & Permissions
          </button>
          {subordinates && subordinates.length > 0 && (
            <button
              onClick={() => setActiveTab('team')}
              className={`px-4 py-2 border-b-2 transition-colors ${
                activeTab === 'team'
                  ? 'border-primary text-primary font-medium'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              Équipe ({subordinates.length})
            </button>
          )}
          <button
            onClick={() => setActiveTab('stats')}
            className={`px-4 py-2 border-b-2 transition-colors ${
              activeTab === 'stats'
                ? 'border-primary text-primary font-medium'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            Statistiques
          </button>
          <button
            onClick={() => setActiveTab('activity')}
            className={`px-4 py-2 border-b-2 transition-colors ${
              activeTab === 'activity'
                ? 'border-primary text-primary font-medium'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            Activité
          </button>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'info' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Informations Générales</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm text-muted-foreground">Email</label>
                <div className="flex items-center gap-2 mt-1">
                  <Mail className="size-4 text-muted-foreground" />
                  <span>{user.email}</span>
                </div>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">Dernière connexion</label>
                <div className="flex items-center gap-2 mt-1">
                  <Calendar className="size-4 text-muted-foreground" />
                  <span>
                    {user.last_login_at
                      ? new Date(user.last_login_at).toLocaleString('fr-FR')
                      : 'Jamais'}
                  </span>
                </div>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">Créé le</label>
                <div className="flex items-center gap-2 mt-1">
                  <Calendar className="size-4 text-muted-foreground" />
                  <span>
                    {user.created_at
                      ? new Date(user.created_at).toLocaleDateString('fr-FR')
                      : 'N/A'}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {user.manager && (
            <Card>
              <CardHeader>
                <CardTitle>Hiérarchie</CardTitle>
              </CardHeader>
              <CardContent>
                <div>
                  <label className="text-sm text-muted-foreground">Manager</label>
                  <div className="flex items-center gap-2 mt-1">
                    <UsersIcon className="size-4 text-muted-foreground" />
                    <span>{user.manager.name}</span>
                    <span className="text-muted-foreground">({user.manager.email})</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {activeTab === 'roles' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Rôles</CardTitle>
              <PermissionGate permissions="manage-users">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setRolesModalOpen(true)}
                  disabled={!can.manageUsers}
                >
                  <Shield className="size-4 mr-2" />
                  Gérer les rôles
                </Button>
              </PermissionGate>
            </CardHeader>
            <CardContent>
              {user.roles && user.roles.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {user.roles.map((role) => (
                    <span
                      key={role.id}
                      className="px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800 flex items-center gap-2"
                    >
                      <Shield className="size-4" />
                      {role.name}
                    </span>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Shield className="size-12 mx-auto mb-2 opacity-50" />
                  <p>Aucun rôle assigné</p>
                  <PermissionGate permissions="manage-users">
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-4"
                      onClick={() => setRolesModalOpen(true)}
                    >
                      Assigner un rôle
                    </Button>
                  </PermissionGate>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Permissions</CardTitle>
            </CardHeader>
            <CardContent>
              {user.permissions && user.permissions.length > 0 ? (
                <div className="space-y-2 max-h-[300px] overflow-y-auto">
                  {user.permissions.map((permission) => (
                    <div key={permission.id} className="text-sm">
                      • {permission.display_name || permission.name}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Shield className="size-12 mx-auto mb-2 opacity-50" />
                  <p>Aucune permission assignée</p>
                  <p className="text-xs mt-2">
                    Les permissions sont héritées des rôles assignés
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'team' && subordinates && (
        <Card>
          <CardHeader>
            <CardTitle>Membres de l'Équipe</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {subordinates.map((subordinate) => (
                <div
                  key={subordinate.id}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 cursor-pointer"
                  onClick={() => navigate(`/users/${subordinate.id}`)}
                >
                  <div>
                    <div className="font-medium">{subordinate.name}</div>
                    <div className="text-sm text-muted-foreground">{subordinate.email}</div>
                  </div>
                  <span className="px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
                    {subordinate.role}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {activeTab === 'stats' && user.stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Visites</p>
                  <p className="text-2xl font-bold">{user.stats.visits_count}</p>
                </div>
                <TrendingUp className="size-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Rapports</p>
                  <p className="text-2xl font-bold">{user.stats.reports_count}</p>
                </div>
                <TrendingUp className="size-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Follow-ups</p>
                  <p className="text-2xl font-bold">{user.stats.follow_ups_count}</p>
                </div>
                <TrendingUp className="size-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Subordonnés</p>
                  <p className="text-2xl font-bold">{user.stats.subordinates_count}</p>
                </div>
                <UsersIcon className="size-8 text-orange-500" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'activity' && (
        <UserActivityTimeline userId={userId} />
      )}

      {/* Delete Dialog */}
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
            <AlertDialogAction onClick={handleDelete} className="bg-destructive">
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Reset Password Dialog */}
      <AlertDialog open={resetPasswordDialogOpen} onOpenChange={setResetPasswordDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Réinitialiser le mot de passe</AlertDialogTitle>
            <AlertDialogDescription>
              Un nouveau mot de passe temporaire sera généré et envoyé par email à l'utilisateur.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleResetPassword}>Réinitialiser</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Edit User Modal */}
      <UserFormModal
        open={editModalOpen}
        onOpenChange={setEditModalOpen}
        user={user}
      />

      {/* User Roles Modal */}
      <UserRolesModal
        open={rolesModalOpen}
        onOpenChange={setRolesModalOpen}
        userId={userId}
        userName={user.name}
      />
    </div>
  );
}
