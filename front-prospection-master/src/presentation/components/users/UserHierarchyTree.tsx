/**
 * User Hierarchy Tree Component
 * Displays a hierarchical tree view of users and their subordinates
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { UserResource } from '@/domain/types/user.types';
import { UserStatusBadge } from './UserStatusBadge';
import { UserRoleBadge } from './UserRoleBadge';
import { Button } from '@/components/ui/button';
import { ChevronDown, ChevronRight, User, Mail } from 'lucide-react';
import { cn } from '@/lib/utils';

interface UserHierarchyTreeProps {
  user: UserResource;
  level?: number;
  className?: string;
}

interface TreeNodeProps {
  user: UserResource;
  level: number;
  onUserClick?: (userId: number) => void;
}

function TreeNode({ user, level, onUserClick }: TreeNodeProps) {
  const [isExpanded, setIsExpanded] = useState(level === 0);
  const hasSubordinates = user.subordinates && user.subordinates.length > 0;

  const handleToggle = () => {
    if (hasSubordinates) {
      setIsExpanded(!isExpanded);
    }
  };

  const handleUserClick = () => {
    if (onUserClick) {
      onUserClick(user.id);
    }
  };

  return (
    <div className="select-none">
      {/* User Node */}
      <div
        className={cn(
          'flex items-center gap-2 p-3 rounded-lg hover:bg-muted/50 transition-colors',
          level > 0 && 'ml-6 border-l-2 border-muted'
        )}
        style={{ paddingLeft: `${level * 1.5}rem` }}
      >
        {/* Expand/Collapse Button */}
        {hasSubordinates ? (
          <Button
            variant="ghost"
            size="sm"
            className="size-6 p-0"
            onClick={handleToggle}
          >
            {isExpanded ? (
              <ChevronDown className="size-4" />
            ) : (
              <ChevronRight className="size-4" />
            )}
          </Button>
        ) : (
          <div className="size-6" />
        )}

        {/* User Avatar */}
        <div className="size-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
          <span className="text-sm font-semibold text-primary">
            {user.name.charAt(0).toUpperCase()}
          </span>
        </div>

        {/* User Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <button
              onClick={handleUserClick}
              className="font-medium hover:text-primary transition-colors truncate"
            >
              {user.name}
            </button>
            <UserStatusBadge isActive={user.is_active} showIcon={false} />
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Mail className="size-3" />
            <span className="truncate">{user.email}</span>
          </div>
        </div>

        {/* Roles */}
        {user.roles && user.roles.length > 0 && (
          <div className="flex gap-1 flex-wrap">
            {user.roles.map((role) => (
              <UserRoleBadge key={role.id} role={role.name} showIcon={false} />
            ))}
          </div>
        )}

        {/* Subordinates Count */}
        {hasSubordinates && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
            <User className="size-3" />
            <span>{user.subordinates!.length}</span>
          </div>
        )}
      </div>

      {/* Subordinates */}
      {hasSubordinates && isExpanded && (
        <div className="mt-1">
          {user.subordinates!.map((subordinate) => {
            // Convert UserListResource to UserResource for rendering
            const subordinateUser: UserResource = {
              id: typeof subordinate.id === 'string' ? parseInt(subordinate.id) : subordinate.id,
              name: subordinate.name,
              email: subordinate.email,
              is_active: typeof subordinate.is_active === 'string' ? subordinate.is_active === 'true' : subordinate.is_active,
              last_login_at: null,
              created_at: null,
              updated_at: null,
              roles: subordinate.role ? [{ id: 0, name: subordinate.role, guard_name: 'web', created_at: null, updated_at: null }] : [],
            };
            return (
              <TreeNode
                key={subordinate.id}
                user={subordinateUser}
                level={level + 1}
                onUserClick={onUserClick}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

export function UserHierarchyTree({ user, level = 0, className }: UserHierarchyTreeProps) {
  const navigate = useNavigate();

  const handleUserClick = (userId: number) => {
    navigate(`/users/${userId}`);
  };

  return (
    <div className={cn('space-y-1', className)}>
      <TreeNode user={user} level={level} onUserClick={handleUserClick} />
    </div>
  );
}
