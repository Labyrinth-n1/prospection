import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Shield, Users } from 'lucide-react';
import { rolesService } from '@/infrastructure/api/services/roles.service';
import { Role, Permission } from '@/domain/entities/user.entity';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { RoleFormDialog, DeleteRoleDialog } from '@/presentation/components/roles';

export function RolesListPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingRoleDetails, setLoadingRoleDetails] = useState(false);

  useEffect(() => {
    loadRoles();
  }, []);

  const loadRoles = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await rolesService.getRoles();
      setRoles(response.roles);
      setPermissions(response.permissions);
    } catch (error) {
      setError('Impossible de charger les rôles');
      console.error('Error loading roles:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRole = () => {
    setSelectedRole(null);
    setIsFormOpen(true);
  };

  const handleEditRole = async (role: Role) => {
    try {
      setLoadingRoleDetails(true);
      // Load full role details with permissions
      const roleDetails = await rolesService.getRole(role.id);
      
      // Transform the role data to match our Role interface
      const fullRole: Role = {
        id: roleDetails.role.id,
        name: roleDetails.role.name,
        guard_name: roleDetails.role.guard_name,
        created_at: null,
        updated_at: null,
        // Convert permissions object to array if needed
        permissions: roleDetails.role.permissions 
          ? Object.values(roleDetails.role.permissions).map((p: any) => ({
              id: p.id || 0,
              name: p.name || p,
              display_name: p.display_name || p.name || p,
              guard_name: p.guard_name || 'web',
              parent_id: p.parent_id || null,
              created_at: p.created_at || null,
              updated_at: p.updated_at || null,
            }))
          : [],
      };
      
      setSelectedRole(fullRole);
      setIsFormOpen(true);
    } catch (error) {
      console.error('Error loading role details:', error);
      // Fallback to using the role from the list
      setSelectedRole(role);
      setIsFormOpen(true);
    } finally {
      setLoadingRoleDetails(false);
    }
  };

  const handleDeleteRole = (role: Role) => {
    setSelectedRole(role);
    setIsDeleteOpen(true);
  };

  const handleFormSuccess = () => {
    setIsFormOpen(false);
    setSelectedRole(null);
    loadRoles();
  };

  const handleDeleteSuccess = () => {
    setIsDeleteOpen(false);
    setSelectedRole(null);
    loadRoles();
  };

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <p className="text-muted-foreground">Chargement...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <p className="text-destructive">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Rôles & Permissions</h1>
          <p className="text-muted-foreground">
            Gérer les rôles utilisateurs et leurs permissions
          </p>
        </div>
        <Button onClick={handleCreateRole}>
          <Plus className="mr-2 h-4 w-4" />
          Nouveau rôle
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {roles.map((role) => (
          <Card key={role.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-primary" />
                  <CardTitle className="text-lg">{role.name}</CardTitle>
                </div>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleEditRole(role)}
                    disabled={loadingRoleDetails}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDeleteRole(role)}
                    disabled={loadingRoleDetails}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
              <CardDescription className="flex items-center gap-2 mt-2">
                <Users className="h-4 w-4" />
                <span>{role.guard_name}</span>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p className="text-sm font-medium">Permissions:</p>
                <div className="flex flex-wrap gap-1">
                  {role.permissions && role.permissions.length > 0 ? (
                    role.permissions.map((permission) => (
                      <Badge key={permission.id} variant="secondary" className="text-xs">
                        {permission.display_name || permission.name}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-sm text-muted-foreground">Aucune permission</span>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <RoleFormDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        role={selectedRole}
        permissions={permissions}
        onSuccess={handleFormSuccess}
      />

      <DeleteRoleDialog
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        role={selectedRole}
        onSuccess={handleDeleteSuccess}
      />
    </div>
  );
}
