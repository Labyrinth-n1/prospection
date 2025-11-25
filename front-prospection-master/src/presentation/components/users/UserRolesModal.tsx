/**
 * User Roles Modal
 * Modal for managing user roles and viewing associated permissions
 */

import { useEffect, useState } from 'react';
import {
  useUserRoles,
  useAssignRoles,
  useRemoveRoles,
  useRolesList,
} from '@/presentation/hooks/use-users';
import type { Role, Permission } from '@/domain/entities/user.entity';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Loader2, Shield, CheckCircle2, XCircle } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';

interface UserRolesModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: number;
  userName: string;
  onSuccess?: () => void;
}

export function UserRolesModal({
  open,
  onOpenChange,
  userId,
  userName,
  onSuccess,
}: UserRolesModalProps) {
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [expandedRole, setExpandedRole] = useState<number | null>(null);

  const { data: userRolesData, isLoading: isLoadingUserRoles } = useUserRoles(userId);
  const { data: availableRoles, isLoading: isLoadingRoles } = useRolesList();
  const assignRoles = useAssignRoles();
  const removeRoles = useRemoveRoles();

  // Extract current user roles
  const currentUserRoles: Role[] = userRolesData?.roles || [];

  // Initialize selected roles when data loads
  useEffect(() => {
    if (open && currentUserRoles) {
      setSelectedRoles(currentUserRoles.map((role) => role.name));
    }
  }, [open, currentUserRoles]);

  const handleToggleRole = (roleName: string) => {
    setSelectedRoles((prev) =>
      prev.includes(roleName) ? prev.filter((r) => r !== roleName) : [...prev, roleName]
    );
  };

  const handleSave = async () => {
    try {
      const currentRoleNames = currentUserRoles.map((r) => r.name);
      const rolesToAdd = selectedRoles.filter((r) => !currentRoleNames.includes(r));
      const rolesToRemove = currentRoleNames.filter((r) => !selectedRoles.includes(r));

      // Assign new roles
      if (rolesToAdd.length > 0) {
        await assignRoles.mutateAsync({ id: userId, roles: rolesToAdd });
      }

      // Remove roles
      if (rolesToRemove.length > 0) {
        await removeRoles.mutateAsync({ id: userId, roles: rolesToRemove });
      }

      onOpenChange(false);
      onSuccess?.();
    } catch (error) {
      // Error is handled by the mutation hooks
      console.error('Error saving roles:', error);
    }
  };

  const isRoleSelected = (roleName: string) => selectedRoles.includes(roleName);

  const getRolePermissions = (roleId: number): Permission[] => {
    const role = availableRoles?.find((r) => r.id === roleId);
    return role?.permissions || [];
  };

  const isLoading = isLoadingUserRoles || isLoadingRoles;
  const isSaving = assignRoles.isPending || removeRoles.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="size-5" />
            Gérer les rôles
          </DialogTitle>
          <DialogDescription>
            Gérer les rôles et permissions pour <strong>{userName}</strong>
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="size-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <ScrollArea className="flex-1 pr-4">
            <div className="space-y-6">
              {/* Current Roles Summary */}
              <div className="space-y-3">
                <h3 className="text-sm font-medium">Rôles actuels</h3>
                <div className="flex flex-wrap gap-2">
                  {currentUserRoles.length > 0 ? (
                    currentUserRoles.map((role) => (
                      <Badge key={role.id} variant="secondary" className="gap-1">
                        <CheckCircle2 className="size-3" />
                        {role.name}
                      </Badge>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">Aucun rôle assigné</p>
                  )}
                </div>
              </div>

              <Separator />

              {/* Available Roles */}
              <div className="space-y-4">
                <h3 className="text-sm font-medium">Rôles disponibles</h3>

                {availableRoles && availableRoles.length > 0 ? (
                  <div className="space-y-3">
                    {availableRoles.map((role) => {
                      const isSelected = isRoleSelected(role.name);
                      const permissions = getRolePermissions(role.id);
                      const isExpanded = expandedRole === role.id;

                      return (
                        <div
                          key={role.id}
                          className={`border rounded-lg p-4 transition-colors ${
                            isSelected ? 'border-primary bg-primary/5' : 'border-border'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <Checkbox
                              id={`role-${role.id}`}
                              checked={isSelected}
                              onCheckedChange={() => handleToggleRole(role.name)}
                              className="mt-1"
                            />
                            <div className="flex-1 space-y-2">
                              <div className="flex items-center justify-between">
                                <Label
                                  htmlFor={`role-${role.id}`}
                                  className="text-base font-medium cursor-pointer"
                                >
                                  {role.name}
                                </Label>
                                {isSelected && (
                                  <Badge variant="primary" className="gap-1">
                                    <CheckCircle2 className="size-3" />
                                    Sélectionné
                                  </Badge>
                                )}
                              </div>

                              {/* Permissions */}
                              {permissions.length > 0 && (
                                <div className="space-y-2">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setExpandedRole(isExpanded ? null : role.id)
                                    }
                                    className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                                  >
                                    {isExpanded ? '▼' : '▶'} {permissions.length} permission
                                    {permissions.length > 1 ? 's' : ''}
                                  </button>

                                  {isExpanded && (
                                    <div className="pl-4 space-y-1">
                                      {permissions.map((permission) => (
                                        <div
                                          key={permission.id}
                                          className="flex items-center gap-2 text-xs text-muted-foreground"
                                        >
                                          <div className="size-1 rounded-full bg-muted-foreground" />
                                          <span>
                                            {permission.display_name || permission.name}
                                          </span>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">Aucun rôle disponible</p>
                )}
              </div>

              {/* Changes Summary */}
              {selectedRoles.length !== currentUserRoles.length ||
              !selectedRoles.every((r) =>
                currentUserRoles.some((cr) => cr.name === r)
              ) ? (
                <>
                  <Separator />
                  <div className="space-y-3">
                    <h3 className="text-sm font-medium">Modifications</h3>
                    <div className="space-y-2">
                      {/* Roles to add */}
                      {selectedRoles
                        .filter(
                          (r) => !currentUserRoles.some((cr) => cr.name === r)
                        )
                        .map((roleName) => (
                          <div
                            key={roleName}
                            className="flex items-center gap-2 text-sm text-green-600"
                          >
                            <CheckCircle2 className="size-4" />
                            <span>Ajouter: {roleName}</span>
                          </div>
                        ))}

                      {/* Roles to remove */}
                      {currentUserRoles
                        .filter((cr) => !selectedRoles.includes(cr.name))
                        .map((role) => (
                          <div
                            key={role.id}
                            className="flex items-center gap-2 text-sm text-red-600"
                          >
                            <XCircle className="size-4" />
                            <span>Retirer: {role.name}</span>
                          </div>
                        ))}
                    </div>
                  </div>
                </>
              ) : null}
            </div>
          </ScrollArea>
        )}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSaving}
          >
            Annuler
          </Button>
          <Button type="button" onClick={handleSave} disabled={isLoading || isSaving}>
            {isSaving && <Loader2 className="mr-2 size-4 animate-spin" />}
            Enregistrer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
