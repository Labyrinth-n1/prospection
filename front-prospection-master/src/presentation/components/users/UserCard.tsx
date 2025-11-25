/**
 * User Card Component
 * Displays a user summary card with key information
 */

import { useNavigate } from 'react-router-dom';
import type { UserResource } from '@/domain/types/user.types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UserStatusBadge } from './UserStatusBadge';
import { UserRoleBadge } from './UserRoleBadge';
import { Mail, Calendar, Users, Eye } from 'lucide-react';
import { cn } from '@/lib/utils';

interface UserCardProps {
  user: UserResource;
  className?: string;
  showActions?: boolean;
  onEdit?: (user: UserResource) => void;
}

export function UserCard({ user, className, showActions = true, onEdit }: UserCardProps) {
  const navigate = useNavigate();

  const handleViewDetails = () => {
    navigate(`/users/${user.id}`);
  };

  return (
    <Card className={cn('hover:shadow-md transition-shadow', className)}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            {/* User Avatar */}
            <div className="size-12 rounded-full bg-primary/10 flex items-center justify-center">
              <span className="text-lg font-semibold text-primary">
                {user.name.charAt(0).toUpperCase()}
              </span>
            </div>
            
            {/* User Info */}
            <div>
              <h3 className="font-semibold text-lg">{user.name}</h3>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Mail className="size-3" />
                <span>{user.email}</span>
              </div>
            </div>
          </div>

          {/* Status Badge */}
          <UserStatusBadge isActive={user.is_active} />
        </div>

        {/* Roles */}
        {user.roles && user.roles.length > 0 && (
          <div className="mb-4">
            <div className="flex flex-wrap gap-2">
              {user.roles.map((role) => (
                <UserRoleBadge key={role.id} role={role.name} />
              ))}
            </div>
          </div>
        )}

        {/* Manager Info */}
        {user.manager && (
          <div className="mb-4 p-3 bg-muted/50 rounded-lg">
            <p className="text-xs text-muted-foreground mb-1">Manager</p>
            <p className="text-sm font-medium">{user.manager.name}</p>
          </div>
        )}

        {/* Stats */}
        {user.stats && (
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="p-2 bg-muted/30 rounded">
              <p className="text-xs text-muted-foreground">Visites</p>
              <p className="text-lg font-semibold">{user.stats.visits_count}</p>
            </div>
            <div className="p-2 bg-muted/30 rounded">
              <p className="text-xs text-muted-foreground">Rapports</p>
              <p className="text-lg font-semibold">{user.stats.reports_count}</p>
            </div>
            <div className="p-2 bg-muted/30 rounded">
              <p className="text-xs text-muted-foreground">Suivis</p>
              <p className="text-lg font-semibold">{user.stats.follow_ups_count}</p>
            </div>
            <div className="p-2 bg-muted/30 rounded">
              <p className="text-xs text-muted-foreground">Équipe</p>
              <p className="text-lg font-semibold">{user.stats.subordinates_count}</p>
            </div>
          </div>
        )}

        {/* Last Login */}
        {user.last_login_at && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
            <Calendar className="size-3" />
            <span>
              Dernière connexion: {new Date(user.last_login_at).toLocaleDateString('fr-FR')}
            </span>
          </div>
        )}

        {/* Subordinates Count */}
        {user.subordinates_count !== undefined && user.subordinates_count > 0 && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
            <Users className="size-3" />
            <span>{user.subordinates_count} membre(s) d'équipe</span>
          </div>
        )}

        {/* Actions */}
        {showActions && (
          <div className="flex gap-2 pt-4 border-t">
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={handleViewDetails}
            >
              <Eye className="size-4" />
              Voir détails
            </Button>
            {onEdit && (
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={() => onEdit(user)}
              >
                Modifier
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
