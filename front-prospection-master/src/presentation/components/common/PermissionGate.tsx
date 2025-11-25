/**
 * Permission Gate Component
 * Conditionally renders children based on user permissions or roles
 */

import { ReactNode } from 'react';
import { usePermissions } from '@/presentation/hooks/use-permissions';

interface PermissionGateProps {
  children: ReactNode;
  /** Required permission name(s) */
  permissions?: string | string[];
  /** Required role name(s) */
  roles?: string | string[];
  /** Require all permissions/roles (AND logic) or any (OR logic) */
  requireAll?: boolean;
  /** Fallback content to render when permission check fails */
  fallback?: ReactNode;
}

/**
 * Component that conditionally renders children based on user permissions or roles
 * 
 * @example
 * // Render only for users with 'edit-client' permission
 * <PermissionGate permissions="edit-client">
 *   <EditButton />
 * </PermissionGate>
 * 
 * @example
 * // Render only for managers or admins
 * <PermissionGate roles={['manager', 'admin']}>
 *   <AdminPanel />
 * </PermissionGate>
 * 
 * @example
 * // Render only for users with all specified permissions
 * <PermissionGate permissions={['edit-client', 'delete-client']} requireAll>
 *   <DangerZone />
 * </PermissionGate>
 */
export const PermissionGate = ({
  children,
  permissions,
  roles,
  requireAll = false,
  fallback = null,
}: PermissionGateProps) => {
  const {
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    hasRole,
    hasAnyRole,
    hasAllRoles,
  } = usePermissions();

  let hasAccess = true;

  // Check permissions
  if (permissions) {
    const permissionArray = Array.isArray(permissions) ? permissions : [permissions];
    
    if (requireAll) {
      hasAccess = hasAccess && hasAllPermissions(permissionArray);
    } else {
      hasAccess = hasAccess && (permissionArray.length === 1 
        ? hasPermission(permissionArray[0]) 
        : hasAnyPermission(permissionArray));
    }
  }

  // Check roles
  if (roles) {
    const roleArray = Array.isArray(roles) ? roles : [roles];
    
    if (requireAll) {
      hasAccess = hasAccess && hasAllRoles(roleArray);
    } else {
      hasAccess = hasAccess && (roleArray.length === 1 
        ? hasRole(roleArray[0]) 
        : hasAnyRole(roleArray));
    }
  }

  return hasAccess ? <>{children}</> : <>{fallback}</>;
};
