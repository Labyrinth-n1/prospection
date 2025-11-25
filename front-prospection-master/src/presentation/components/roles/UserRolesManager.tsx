import { useState, useEffect } from 'react';
import { rolesService } from '@/infrastructure/api/services/roles.service';
import { usersService } from '@/infrastructure/api/services/users.service';
import { Role } from '@/domain/entities/user.entity';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Shield, Save } from 'lucide-react';

interface UserRolesManagerProps {
  userId: number;
  currentRoles?: Role[];
  onUpdate?: () => void;
}

export function UserRolesManager({ userId, currentRoles = [], onUpdate }: UserRolesManagerProps) {
  const [availableRoles, setAvailableRoles] = useState<Role[]>([]);
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    loadRoles();
  }, []);

  useEffect(() => {
    setSelectedRoles(currentRoles.map((role) => role.name));
  }, [currentRoles]);

  const loadRoles = async () => {
    try {
      setLoading(true);
      setError(null);
      const rolesList = await usersService.getRolesList();
      setAvailableRoles(rolesList);
    } catch (error) {
      setError('Impossible de charger les rôles');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleRole = (roleName: string) => {
    setSelectedRoles((prev) =>
      prev.includes(roleName) ? prev.filter((r) => r !== roleName) : [...prev, roleName]
    );
    setSuccess(null);
    setError(null);
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);
      setSuccess(null);
      await rolesService.syncUserRoles(userId, selectedRoles);
      setSuccess('Rôles mis à jour avec succès');
      onUpdate?.();
    } catch (error: any) {
      setError(error.response?.data?.message || 'Impossible de mettre à jour les rôles');
    } finally {
      setSaving(false);
    }
  };

  const hasChanges =
    JSON.stringify([...selectedRoles].sort()) !==
    JSON.stringify([...currentRoles.map((r) => r.name)].sort());

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Rôles
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Chargement...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5" />
          Rôles
        </CardTitle>
        <CardDescription>Gérer les rôles assignés à cet utilisateur</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        {success && (
          <Alert>
            <AlertDescription>{success}</AlertDescription>
          </Alert>
        )}
        <div className="space-y-2">
          {availableRoles.map((role) => (
            <div key={role.id} className="flex items-center space-x-2">
              <Checkbox
                id={`role-${role.id}`}
                checked={selectedRoles.includes(role.name)}
                onCheckedChange={() => handleToggleRole(role.name)}
              />
              <label
                htmlFor={`role-${role.id}`}
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex-1"
              >
                {role.name}
              </label>
              {role.permissions && role.permissions.length > 0 && (
                <Badge variant="secondary" className="text-xs">
                  {role.permissions.length} permissions
                </Badge>
              )}
            </div>
          ))}
        </div>

        {hasChanges && (
          <Button onClick={handleSave} disabled={saving} className="w-full">
            <Save className="mr-2 h-4 w-4" />
            {saving ? 'Enregistrement...' : 'Enregistrer les modifications'}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
