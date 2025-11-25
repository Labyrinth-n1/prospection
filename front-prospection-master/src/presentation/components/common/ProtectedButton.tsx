/**
 * Protected Button Component
 * Button that is automatically disabled based on permissions
 */

import { ButtonHTMLAttributes, ReactNode } from 'react';
import { usePermissions } from '@/presentation/hooks/use-permissions';

interface ProtectedButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  /** Required permission name(s) */
  permissions?: string | string[];
  /** Required role name(s) */
  roles?: string | string[];
  /** Require all permissions/roles (AND logic) or any (OR logic) */
  requireAll?: boolean;
  /** Tooltip text to show when button is disabled due to permissions */
  disabledTooltip?: string;
}

/**
 * Button component that is automatically disabled based on user permissions or roles
 * 
 * @example
 * <ProtectedButton permissions="delete-client" onClick={handleDelete}>
 *   Delete Client
 * </ProtectedButton>
 * 
 * @example
 * <ProtectedButton roles={['manager', 'admin']} onClick={handleApprove}>
 *   Approve
 * </ProtectedButton>
 */
export const ProtectedButton = ({
  children,
  permissions,
  roles,
  requireAll = false,
  disabledTooltip,
  disabled,
  title,
  ...props
}: ProtectedButtonProps) => {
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

  const isDisabled = disabled || !hasAccess;
  const buttonTitle = !hasAccess && disabledTooltip ? disabledTooltip : title;

  return (
    <button
      {...props}
      disabled={isDisabled}
      title={buttonTitle}
      className={`${props.className || ''} ${!hasAccess ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      {children}
    </button>
  );
};
