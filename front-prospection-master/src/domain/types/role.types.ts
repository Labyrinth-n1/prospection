import { Role, Permission } from '../entities/user.entity'

/**
 * Get Roles Response
 * Response containing all roles and permissions
 */
export interface GetRolesResponse {
  roles: Role[]
  permissions: Permission[]
}

/**
 * Create Role Request
 * Data required to create a new role
 */
export interface CreateRoleRequest {
  name: string
  guard_name?: string | null
  permissions?: string[] | null
}

/**
 * Create Role Response
 * Response after successfully creating a role
 */
export interface CreateRoleResponse {
  success: boolean
  message: string
  role: {
    id: string
    name: string
    guard_name: string
    permissions: string
  }
}

/**
 * Get Role Response
 * Response containing role details with permissions
 */
export interface GetRoleResponse {
  success: boolean
  role: {
    id: number
    name: string
    guard_name: string
    permissions: Record<string, unknown>
    users_count: number
  }
}

/**
 * Update Role Request
 * Data required to update an existing role
 */
export interface UpdateRoleRequest {
  name?: string
  permissions?: string[] | null
}

/**
 * Update Role Response
 * Response after successfully updating a role
 */
export interface UpdateRoleResponse {
  success: boolean
  message: string
  role: {
    id: number
    name: string
    guard_name: string
    permissions: Record<string, unknown>
  }
}

/**
 * Delete Role Response
 * Response after successfully deleting a role
 */
export interface DeleteRoleResponse {
  success: boolean
  message: string
}

/**
 * Assign Permissions Request
 * Data required to assign permissions to a role
 */
export interface AssignPermissionsRequest {
  permissions: string[]
}

/**
 * Assign Permissions Response
 * Response after successfully assigning permissions to a role
 */
export interface AssignPermissionsResponse {
  success: boolean
  message: string
  role: {
    id: number
    name: string
    permissions: Record<string, unknown>
  }
}

/**
 * Sync User Roles Request
 * Data required to sync roles for a user
 */
export interface SyncUserRolesRequest {
  roles: string[]
}

/**
 * Sync User Roles Response
 * Response after successfully syncing user roles
 */
export interface SyncUserRolesResponse {
  roles: Role[]
}

/**
 * Sync User Permissions Request
 * Data required to sync permissions for a user
 */
export interface SyncUserPermissionsRequest {
  permissions: string[]
}

/**
 * Sync User Permissions Response
 * Response after successfully syncing user permissions
 */
export interface SyncUserPermissionsResponse {
  permissions: Permission[]
}
