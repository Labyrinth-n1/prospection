/**
 * Can Hook
 * Simplified hook for checking if user can perform specific actions
 */

import { usePermissions } from './use-permissions';

/**
 * Hook for checking if user can perform specific actions
 * Provides a simple API for permission checks in components
 * 
 * @example
 * const can = useCan();
 * 
 * <button disabled={!can.editClient}>Edit</button>
 * <button disabled={!can.deleteClient}>Delete</button>
 * {can.viewAllData && <AdminPanel />}
 */
export const useCan = () => {
  const {
    hasPermission,
    hasRole,
    isAgent,
    isManager,
    isAdmin,
    canViewAllData,
    canViewOwnDataOnly,
  } = usePermissions();

  return {
    // Role checks
    isAgent,
    isManager,
    isAdmin,
    
    // Data visibility
    viewAllData: canViewAllData,
    viewOwnDataOnly: canViewOwnDataOnly,
    
    // Client permissions
    createClient: hasPermission('create-client') || isAgent || isManager || isAdmin,
    editClient: hasPermission('edit-client') || isAgent || isManager || isAdmin,
    deleteClient: hasPermission('delete-client') || isManager || isAdmin,
    viewClient: hasPermission('view-client') || isAgent || isManager || isAdmin,
    convertClient: hasPermission('convert-client') || isAgent || isManager || isAdmin,
    
    // Visit permissions
    createVisit: hasPermission('create-visit') || isAgent || isManager || isAdmin,
    editVisit: hasPermission('edit-visit') || isAgent || isManager || isAdmin,
    deleteVisit: hasPermission('delete-visit') || isManager || isAdmin,
    viewVisit: hasPermission('view-visit') || isAgent || isManager || isAdmin,
    rescheduleVisit: hasPermission('reschedule-visit') || isAgent || isManager || isAdmin,
    cancelVisit: hasPermission('cancel-visit') || isAgent || isManager || isAdmin,
    closeVisit: hasPermission('close-visit') || isAgent || isManager || isAdmin,
    
    // Follow-up permissions
    createFollowUp: hasPermission('create-follow-up') || isAgent || isManager || isAdmin,
    editFollowUp: hasPermission('edit-follow-up') || isAgent || isManager || isAdmin,
    deleteFollowUp: hasPermission('delete-follow-up') || isManager || isAdmin,
    viewFollowUp: hasPermission('view-follow-up') || isAgent || isManager || isAdmin,
    
    // Reminder permissions
    createReminder: hasPermission('create-reminder') || isAgent || isManager || isAdmin,
    editReminder: hasPermission('edit-reminder') || isAgent || isManager || isAdmin,
    deleteReminder: hasPermission('delete-reminder') || isAgent || isManager || isAdmin,
    viewReminder: hasPermission('view-reminder') || isAgent || isManager || isAdmin,
    
    // Focal point permissions
    createFocalPoint: hasPermission('create-focal-point') || isAgent || isManager || isAdmin,
    editFocalPoint: hasPermission('edit-focal-point') || isAgent || isManager || isAdmin,
    deleteFocalPoint: hasPermission('delete-focal-point') || isManager || isAdmin,
    
    // Product permissions
    createProduct: hasPermission('create-product') || isAgent || isManager || isAdmin,
    editProduct: hasPermission('edit-product') || isAgent || isManager || isAdmin,
    deleteProduct: hasPermission('delete-product') || isManager || isAdmin,
    
    // Report permissions
    createReport: hasPermission('create-report') || isAgent || isManager || isAdmin,
    editReport: hasPermission('edit-report') || isAgent || isManager || isAdmin,
    viewReport: hasPermission('view-report') || isAgent || isManager || isAdmin,
    
    // User management permissions
    manageUsers: hasPermission('manage-users') || isAdmin,
    createUser: hasPermission('create-user') || isAdmin,
    editUser: hasPermission('edit-user') || isAdmin,
    deleteUser: hasPermission('delete-user') || isAdmin,
    viewUser: hasPermission('view-user') || isAgent || isManager || isAdmin,
    viewAllUsers: hasPermission('view-all-users') || isAdmin,
    viewTeam: hasPermission('view-team-data') || isManager || isAdmin,
    
    // Role management permissions
    assignRoles: hasPermission('assign-roles') || hasPermission('users.manage-roles') || isAdmin,
    viewRoles: hasPermission('view-roles') || isAdmin,
    
    // Admin permissions
    manageRoles: hasPermission('manage-roles') || hasPermission('users.manage-roles') || isAdmin,
    managePermissions: hasPermission('manage-permissions') || hasPermission('users.manage-permissions') || isAdmin,
    viewAuditLog: hasPermission('view-audit-log') || isAdmin,
    
    // Team management (for managers)
    assignVisits: hasPermission('assign-visits') || isManager || isAdmin,
    viewTeamData: hasPermission('view-team-data') || isManager || isAdmin,
    manageTeam: hasPermission('manage-team') || isManager || isAdmin,
    
    // Generic permission check
    perform: (permission: string) => hasPermission(permission),
    hasRole: (role: string) => hasRole(role),
  };
};
