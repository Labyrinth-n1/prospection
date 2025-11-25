/**
 * Permissions Hook
 * Hook for checking user permissions and roles
 */

import { useAuth } from '@/infrastructure/auth/AuthContext';
import { useMemo } from 'react';

/**
 * Hook for checking user permissions and roles
 * @returns Object with permission checking functions
 */
export const usePermissions = () => {
  const { user } = useAuth();

  /**
   * Check if user has a specific role
   * @param roleName - Name of the role to check
   * @returns True if user has the role
   */
  const hasRole = useMemo(() => {
    return (roleName: string): boolean => {
      if (!user || !user.roles) return false;
      return user.roles.some((role) => role?.name?.toLowerCase() === roleName.toLowerCase());
    };
  }, [user]);

  /**
   * Check if user has a specific permission
   * @param permissionName - Name of the permission to check
   * @returns True if user has the permission
   */
  const hasPermission = useMemo(() => {
    return (permissionName: string): boolean => {
      if (!user) return false;

      // Check direct permissions
      if (user.permissions) {
        const hasDirectPermission = user.permissions.some(
          (permission) => permission?.name?.toLowerCase() === permissionName.toLowerCase()
        );
        if (hasDirectPermission) return true;
      }

      // Check role permissions
      if (user.roles) {
        return user.roles.some((role) => {
          if (!role?.permissions) return false;
          return role.permissions.some(
            (permission) => permission?.name?.toLowerCase() === permissionName.toLowerCase()
          );
        });
      }

      return false;
    };
  }, [user]);

  /**
   * Check if user has any of the specified roles
   * @param roleNames - Array of role names to check
   * @returns True if user has any of the roles
   */
  const hasAnyRole = useMemo(() => {
    return (roleNames: string[]): boolean => {
      if (!user || !user.roles) return false;
      return roleNames.some((roleName) => hasRole(roleName));
    };
  }, [user, hasRole]);

  /**
   * Check if user has all of the specified roles
   * @param roleNames - Array of role names to check
   * @returns True if user has all of the roles
   */
  const hasAllRoles = useMemo(() => {
    return (roleNames: string[]): boolean => {
      if (!user || !user.roles) return false;
      return roleNames.every((roleName) => hasRole(roleName));
    };
  }, [user, hasRole]);

  /**
   * Check if user has any of the specified permissions
   * @param permissionNames - Array of permission names to check
   * @returns True if user has any of the permissions
   */
  const hasAnyPermission = useMemo(() => {
    return (permissionNames: string[]): boolean => {
      return permissionNames.some((permissionName) => hasPermission(permissionName));
    };
  }, [hasPermission]);

  /**
   * Check if user has all of the specified permissions
   * @param permissionNames - Array of permission names to check
   * @returns True if user has all of the permissions
   */
  const hasAllPermissions = useMemo(() => {
    return (permissionNames: string[]): boolean => {
      return permissionNames.every((permissionName) => hasPermission(permissionName));
    };
  }, [hasPermission]);

  /**
   * Check if user is an agent (has agent role)
   * @returns True if user is an agent
   */
  const isAgent = useMemo(() => {
    return hasRole('agent');
  }, [hasRole]);

  /**
   * Check if user is a manager (has manager role)
   * @returns True if user is a manager
   */
  const isManager = useMemo(() => {
    return hasRole('manager');
  }, [hasRole]);

  /**
   * Check if user is an admin (has admin role)
   * @returns True if user is an admin
   */
  const isAdmin = useMemo(() => {
    return hasRole('admin');
  }, [hasRole]);

  /**
   * Check if user can view all data (manager or admin)
   * @returns True if user can view all data
   */
  const canViewAllData = useMemo(() => {
    return isManager || isAdmin;
  }, [isManager, isAdmin]);

  /**
   * Check if user can only view their own data (agent)
   * @returns True if user can only view their own data
   */
  const canViewOwnDataOnly = useMemo(() => {
    return isAgent && !isManager && !isAdmin;
  }, [isAgent, isManager, isAdmin]);

  return {
    user,
    hasRole,
    hasPermission,
    hasAnyRole,
    hasAllRoles,
    hasAnyPermission,
    hasAllPermissions,
    isAgent,
    isManager,
    isAdmin,
    canViewAllData,
    canViewOwnDataOnly,
  };
};
