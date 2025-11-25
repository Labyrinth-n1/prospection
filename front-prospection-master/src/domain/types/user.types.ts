/**
 * User Types
 * Type definitions for user management operations
 */

import type { Role, Permission } from '../entities/user.entity';

/**
 * Store User Request
 * Data required to create a new user
 */
export interface StoreUserRequest {
  name: string;
  email: string;
  password?: string;
  password_confirmation?: string;
  manager_id?: number | null;
  is_active: boolean;
  roles: string[];
}

/**
 * Update User Request
 * Data for updating an existing user
 */
export interface UpdateUserRequest {
  name?: string;
  email?: string;
  password?: string;
  password_confirmation?: string;
  manager_id?: number | null;
  is_active?: boolean;
  roles?: string[];
}

/**
 * User Resource
 * Standard representation of a user
 */
export interface UserResource {
  id: number;
  name: string;
  email: string;
  is_active: boolean;
  last_login_at: string | null;
  created_at: string | null;
  updated_at: string | null;
  manager?: {
    id: number;
    name: string;
    email: string;
  } | null;
  subordinates?: UserListResource[];
  roles?: Role[];
  permissions?: Permission[];
  stats?: {
    visits_count: number;
    reports_count: number;
    follow_ups_count: number;
    subordinates_count: number;
  };
  subordinates_count?: number;
}

/**
 * User List Resource
 * Simplified representation for lists
 */
export interface UserListResource {
  id: string;
  name: string;
  email: string;
  is_active: string;
  role: string;
}

/**
 * User Detail Resource
 * Detailed representation with all information
 */
export interface UserDetailResource {
  id: string;
  name: string;
  email: string;
  is_active: string;
  last_login_at: string;
  email_verified_at: string;
  created_at: string;
  updated_at: string;
  roles: Role[];
  permissions: Permission[];
  manager: {
    id: string;
    name: string;
    email: string;
  } | null;
  subordinates: UserListResource[];
  stats: {
    visits_created: string;
    visits_assigned: string;
    visits_planned: string;
    visits_closed: string;
    reports_count: string;
    follow_ups_count: string;
    reminders_pending: string;
    subordinates_count: string;
  };
  is_manager: string;
  hierarchy_depth: string;
}

/**
 * User List Parameters
 * Query parameters for filtering and paginating user list
 */
export interface UserListParams {
  page?: number;
  per_page?: number;
  search?: string;
  role?: string;
  status?: 'active' | 'inactive';
  manager_id?: number;
  sort_by?: 'name' | 'email' | 'created_at' | 'last_login_at';
  sort_order?: 'asc' | 'desc';
  include?: string;
}

/**
 * User Stats
 * Statistics for a user
 */
export interface UserStats {
  visits_count: number;
  reports_count: number;
  follow_ups_count: number;
  subordinates_count: number;
}

/**
 * Global User Stats
 * Global statistics for all users
 */
export interface GlobalUserStats {
  total_users: number;
  active_users: number;
  inactive_users: number;
  managers_count: number;
  agents_count: number;
  admins_count: number;
}

/**
 * Helper function to parse UserDetailResource strings to proper types
 */
export const parseUserDetailResource = (user: UserDetailResource) => ({
  ...user,
  id: parseInt(user.id),
  is_active: user.is_active === 'true',
  hierarchy_depth: parseInt(user.hierarchy_depth),
  is_manager: user.is_manager === 'true',
  manager: user.manager
    ? {
        ...user.manager,
        id: parseInt(user.manager.id),
      }
    : null,
  subordinates: user.subordinates.map((sub) => ({
    ...sub,
    id: parseInt(sub.id),
    is_active: sub.is_active === 'true',
  })),
  stats: {
    visits_created: parseInt(user.stats.visits_created),
    visits_assigned: parseInt(user.stats.visits_assigned),
    visits_planned: parseInt(user.stats.visits_planned),
    visits_closed: parseInt(user.stats.visits_closed),
    reports_count: parseInt(user.stats.reports_count),
    follow_ups_count: parseInt(user.stats.follow_ups_count),
    reminders_pending: parseInt(user.stats.reminders_pending),
    subordinates_count: parseInt(user.stats.subordinates_count),
  },
});

/**
 * Helper function to parse UserListResource strings to proper types
 */
export const parseUserListResource = (user: UserListResource) => ({
  ...user,
  id: parseInt(user.id),
  is_active: user.is_active === 'true',
});
