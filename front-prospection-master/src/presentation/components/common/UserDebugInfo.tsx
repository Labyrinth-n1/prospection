import { useAuth } from '@/infrastructure/auth/AuthContext';
import { usePermissions } from '@/presentation/hooks/use-permissions';
import { useCan } from '@/presentation/hooks/use-can';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Shield, User, CheckCircle, XCircle } from 'lucide-react';

/**
 * Debug component to display current user's roles and permissions
 * Only visible in development mode
 */
export function UserDebugInfo() {
  const { user } = useAuth();
  const { isAdmin, isManager, isAgent } = usePermissions();
  const can = useCan();

  // Only show in development
  if (!import.meta.env.DEV) return null;

  if (!user) {
    return (
      <Card className="border-yellow-500">
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <User className="h-4 w-4" />
            Debug: Aucun utilisateur connecté
          </CardTitle>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card className="border-blue-500">
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <User className="h-4 w-4" />
          Debug: Informations utilisateur
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 text-xs">
        {/* User Info */}
        <div>
          <p className="font-semibold mb-1">Utilisateur:</p>
          <p>ID: {user.id}</p>
          <p>Nom: {user.name}</p>
          <p>Email: {user.email}</p>
        </div>

        {/* Role Flags */}
        <div>
          <p className="font-semibold mb-1">Flags de rôle:</p>
          <div className="flex gap-2 flex-wrap">
            <Badge variant={isAdmin ? 'primary' : 'secondary'}>
              {isAdmin ? <CheckCircle className="h-3 w-3 mr-1" /> : <XCircle className="h-3 w-3 mr-1" />}
              Admin
            </Badge>
            <Badge variant={isManager ? 'primary' : 'secondary'}>
              {isManager ? <CheckCircle className="h-3 w-3 mr-1" /> : <XCircle className="h-3 w-3 mr-1" />}
              Manager
            </Badge>
            <Badge variant={isAgent ? 'primary' : 'secondary'}>
              {isAgent ? <CheckCircle className="h-3 w-3 mr-1" /> : <XCircle className="h-3 w-3 mr-1" />}
              Agent
            </Badge>
          </div>
        </div>

        {/* Roles */}
        <div>
          <p className="font-semibold mb-1">Rôles assignés ({user.roles?.length || 0}):</p>
          {user.roles && user.roles.length > 0 ? (
            <div className="flex gap-1 flex-wrap">
              {user.roles.map((role) => (
                <Badge key={role.id} variant="outline" className="text-xs">
                  <Shield className="h-3 w-3 mr-1" />
                  {role.name}
                </Badge>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">Aucun rôle assigné</p>
          )}
        </div>

        {/* Permissions */}
        <div>
          <p className="font-semibold mb-1">Permissions directes ({user.permissions?.length || 0}):</p>
          {user.permissions && user.permissions.length > 0 ? (
            <div className="max-h-32 overflow-y-auto space-y-1">
              {user.permissions.map((permission) => (
                <div key={permission.id} className="text-xs">
                  • {permission.display_name || permission.name}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">Aucune permission directe</p>
          )}
        </div>

        {/* Role Permissions */}
        {user.roles && user.roles.some(role => role.permissions && role.permissions.length > 0) && (
          <div>
            <p className="font-semibold mb-1">Permissions via rôles:</p>
            <div className="max-h-32 overflow-y-auto space-y-2">
              {user.roles.map((role) => (
                role.permissions && role.permissions.length > 0 && (
                  <div key={role.id}>
                    <p className="text-xs font-medium text-blue-600">{role.name}:</p>
                    <div className="pl-2 space-y-1">
                      {role.permissions.map((permission) => (
                        <div key={permission.id} className="text-xs">
                          • {permission.display_name || permission.name}
                        </div>
                      ))}
                    </div>
                  </div>
                )
              ))}
            </div>
          </div>
        )}

        {/* Key Permissions Check */}
        <div>
          <p className="font-semibold mb-1">Permissions clés:</p>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              {can.manageRoles ? (
                <CheckCircle className="h-3 w-3 text-green-600" />
              ) : (
                <XCircle className="h-3 w-3 text-red-600" />
              )}
              <span>can.manageRoles: {can.manageRoles ? 'OUI' : 'NON'}</span>
            </div>
            <div className="flex items-center gap-2">
              {can.manageUsers ? (
                <CheckCircle className="h-3 w-3 text-green-600" />
              ) : (
                <XCircle className="h-3 w-3 text-red-600" />
              )}
              <span>can.manageUsers: {can.manageUsers ? 'OUI' : 'NON'}</span>
            </div>
            <div className="flex items-center gap-2">
              {can.viewUser ? (
                <CheckCircle className="h-3 w-3 text-green-600" />
              ) : (
                <XCircle className="h-3 w-3 text-red-600" />
              )}
              <span>can.viewUser: {can.viewUser ? 'OUI' : 'NON'}</span>
            </div>
            <div className="flex items-center gap-2">
              {can.perform('users.manage-roles') ? (
                <CheckCircle className="h-3 w-3 text-green-600" />
              ) : (
                <XCircle className="h-3 w-3 text-red-600" />
              )}
              <span>users.manage-roles: {can.perform('users.manage-roles') ? 'OUI' : 'NON'}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
