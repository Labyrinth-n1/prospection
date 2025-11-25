/**
 * Roles Service
 * Handles all role and permission management API calls
 */

import { apiClient } from '../client'
import {
  GetRolesResponse,
  CreateRoleRequest,
  CreateRoleResponse,
  GetRoleResponse,
  UpdateRoleRequest,
  UpdateRoleResponse,
  DeleteRoleResponse,
  SyncUserRolesRequest,
  SyncUserRolesResponse,
  SyncUserPermissionsRequest,
  SyncUserPermissionsResponse,
} from '@/domain/types/role.types'

/**
 * RolesService
 * Service class for role and permission management operations
 */
class RolesService {
  /**
   * Get all roles and permissions
   * @returns Promise with roles and permissions list
   */
  async getRoles(): Promise<GetRolesResponse> {
    const response = await apiClient.get<GetRolesResponse>('/admin/roles')
    return response.data
  }

  /**
   * Get a single role by ID
   * @param id - Role ID
   * @returns Promise with role details including permissions and user count
   */
  async getRole(id: number): Promise<GetRoleResponse> {
    const response = await apiClient.get<GetRoleResponse>(`/admin/roles/${id}`)
    return response.data
  }

  /**
   * Create a new role
   * @param data - Role creation data
   * @returns Promise with created role
   */
  async createRole(data: CreateRoleRequest): Promise<CreateRoleResponse> {
    const response = await apiClient.post<CreateRoleResponse>('/admin/roles', data)
    return response.data
  }

  /**
   * Update an existing role
   * @param id - Role ID
   * @param data - Role update data
   * @returns Promise with updated role
   */
  async updateRole(id: number, data: UpdateRoleRequest): Promise<UpdateRoleResponse> {
    const response = await apiClient.put<UpdateRoleResponse>(`/admin/roles/${id}`, data)
    return response.data
  }

  /**
   * Delete a role
   * @param id - Role ID
   * @returns Promise with deletion response
   */
  async deleteRole(id: number): Promise<DeleteRoleResponse> {
    const response = await apiClient.delete<DeleteRoleResponse>(`/admin/roles/${id}`)
    return response.data
  }

  /**
   * Sync roles for a user
   * @param userId - User ID
   * @param roles - Array of role names to assign to the user
   * @returns Promise with synchronized roles
   */
  async syncUserRoles(userId: number, roles: string[]): Promise<SyncUserRolesResponse> {
    const data: SyncUserRolesRequest = { roles }
    const response = await apiClient.post<SyncUserRolesResponse>(
      `/admin/users/${userId}/roles`,
      data
    )
    return response.data
  }

  /**
   * Sync permissions for a user
   * @param userId - User ID
   * @param permissions - Array of permission names to assign to the user
   * @returns Promise with synchronized permissions
   */
  async syncUserPermissions(
    userId: number,
    permissions: string[]
  ): Promise<SyncUserPermissionsResponse> {
    const data: SyncUserPermissionsRequest = { permissions }
    const response = await apiClient.post<SyncUserPermissionsResponse>(
      `/admin/users/${userId}/permissions`,
      data
    )
    return response.data
  }
}

/**
 * Singleton instance of RolesService
 */
export const rolesService = new RolesService()
