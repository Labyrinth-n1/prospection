/**
 * Users Service
 * API service for user management operations
 */

import { apiClient } from '../client';
import type {
  UserResource,
  UserListResource,
  StoreUserRequest,
  UpdateUserRequest,
  UserListParams,
} from '../../../domain/types/user.types';
import type { PaginatedResponse } from '../../../domain/types/common.types';

class UsersService {
  /**
   * Get paginated list of users
   * @param params - Query parameters for filtering and pagination
   * @returns Paginated list of users
   */
  async getUsers(params?: UserListParams): Promise<PaginatedResponse<UserResource>> {
    const response = await apiClient.get<{
      success: boolean;
      data: UserResource[];
      meta: {
        current_page: number;
        from: number;
        last_page: number;
        per_page: number;
        to: number;
        total: number;
      };
      links: {
        first: string;
        last: string;
        prev: string | null;
        next: string | null;
      };
    }>('/v1/users', { params });

    return {
      data: response.data.data,
      meta: response.data.meta,
      links: response.data.links,
    };
  }

  /**
   * Get a single user by ID
   * @param id - User ID
   * @param params - Optional include parameters (manager, subordinates, roles, permissions, stats)
   * @returns User details
   */
  async getUser(id: number, params?: { include?: string }): Promise<UserResource> {
    const response = await apiClient.get<{ success: boolean; data: UserResource }>(
      `/v1/users/${id}`,
      { params }
    );
    return response.data.data;
  }

  /**
   * Create a new user
   * @param data - User creation data
   * @returns Created user
   */
  async createUser(data: StoreUserRequest): Promise<UserResource> {
    const response = await apiClient.post<{ success: boolean; data: UserResource }>(
      '/v1/users',
      data
    );
    return response.data.data;
  }

  /**
   * Update an existing user
   * @param id - User ID
   * @param data - User update data
   * @returns Updated user
   */
  async updateUser(id: number, data: UpdateUserRequest): Promise<UserResource> {
    const response = await apiClient.put<{ success: boolean; data: UserResource }>(
      `/v1/users/${id}`,
      data
    );
    return response.data.data;
  }

  /**
   * Delete a user (soft delete)
   * @param id - User ID
   */
  async deleteUser(id: number): Promise<void> {
    await apiClient.delete(`/v1/users/${id}`);
  }

  /**
   * Get roles assigned to a user
   * @param id - User ID
   * @returns User roles
   */
  async getUserRoles(id: number): Promise<any> {
    const response = await apiClient.get<{ success: boolean; data: any }>(
      `/v1/users/${id}/roles`
    );
    return response.data.data;
  }

  /**
   * Assign roles to a user
   * @param id - User ID
   * @param roles - Array of role names
   */
  async assignRoles(id: number, roles: string[]): Promise<any> {
    const response = await apiClient.post(`/v1/users/${id}/roles`, { roles });
    return response.data;
  }

  /**
   * Remove roles from a user
   * @param id - User ID
   * @param roles - Array of role names to remove
   */
  async removeRoles(id: number, roles: string[]): Promise<void> {
    await apiClient.delete(`/v1/users/${id}/roles`, { data: { roles } });
  }

  /**
   * Get subordinates of a user
   * @param id - User ID
   * @returns List of subordinates
   */
  async getUserSubordinates(id: number): Promise<UserListResource[]> {
    const response = await apiClient.get<{ success: boolean; data: UserListResource[] }>(
      `/v1/users/${id}/subordinates`
    );
    return response.data.data;
  }

  /**
   * Get team members of the authenticated user
   * @returns List of team members
   */
  async getUserTeam(): Promise<UserListResource[]> {
    const response = await apiClient.get<{ success: boolean; data: UserListResource[] }>(
      '/v1/users/team'
    );
    return response.data.data;
  }

  /**
   * Toggle user active status
   * @param id - User ID
   */
  async toggleUserActive(id: number): Promise<any> {
    const response = await apiClient.post(`/v1/users/${id}/toggle-active`);
    return response.data;
  }

  /**
   * Reset user password (admin action)
   * @param id - User ID
   */
  async resetUserPassword(id: number): Promise<any> {
    const response = await apiClient.post(`/v1/users/${id}/reset-password`);
    return response.data;
  }

  /**
   * Get list of assignable users (for visits)
   * @returns List of users that can be assigned to visits
   */
  async getAssignableUsers(): Promise<UserListResource[]> {
    const response = await apiClient.get<{ success: boolean; data: UserListResource[] }>(
      '/v1/users/assignable'
    );
    return response.data.data;
  }

  /**
   * Get simple list of users (for dropdowns)
   * @returns Simple list of users
   */
  async getUsersList(): Promise<UserListResource[]> {
    const response = await apiClient.get<{ success: boolean; data: UserListResource[] }>(
      '/v1/users/list'
    );
    return response.data.data;
  }

  /**
   * Get list of managers
   * @returns List of users with manager role
   */
  async getManagersList(): Promise<UserListResource[]> {
    const response = await apiClient.get<{ success: boolean; data: UserListResource[] }>(
      '/v1/users/managers/list'
    );
    return response.data.data;
  }

  /**
   * Get user statistics
   * @returns Global user statistics
   */
  async getUserStats(): Promise<any> {
    const response = await apiClient.get('/v1/users/stats');
    return response.data.data;
  }

  /**
   * Get list of permissions (simple list)
   * @returns List of permissions
   */
  async getPermissionsList(): Promise<any[]> {
    const response = await apiClient.get<{ success: boolean; data: any[] }>(
      '/v1/permissions/list'
    );
    return response.data.data;
  }

  /**
   * Get list of roles (simple list)
   * @returns List of roles
   */
  async getRolesList(): Promise<any[]> {
    const response = await apiClient.get<{ success: boolean; data: any[] }>('/v1/roles/list');
    return response.data.data;
  }

  /**
   * Bulk activate users
   * @param userIds - Array of user IDs to activate
   */
  async bulkActivateUsers(userIds: number[]): Promise<any> {
    const response = await apiClient.post('/v1/users/bulk/activate', { user_ids: userIds });
    return response.data;
  }

  /**
   * Bulk deactivate users
   * @param userIds - Array of user IDs to deactivate
   */
  async bulkDeactivateUsers(userIds: number[]): Promise<any> {
    const response = await apiClient.post('/v1/users/bulk/deactivate', { user_ids: userIds });
    return response.data;
  }

  /**
   * Bulk assign roles to users
   * @param userIds - Array of user IDs
   * @param roles - Array of role names to assign
   */
  async bulkAssignRoles(userIds: number[], roles: string[]): Promise<any> {
    const response = await apiClient.post('/v1/users/bulk/assign-roles', {
      user_ids: userIds,
      roles,
    });
    return response.data;
  }

  /**
   * Export users to CSV
   * @param params - Optional filter parameters
   * @returns CSV file blob
   */
  async exportUsers(params?: UserListParams): Promise<Blob> {
    const response = await apiClient.get('/v1/users/export', {
      params,
      responseType: 'blob',
    });
    return response.data;
  }
}

export const usersService = new UsersService();
