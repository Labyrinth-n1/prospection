/**
 * User Entity
 * Represents an authenticated user in the system
 */
export interface User {
  id: number
  name: string
  email: string
  email_verified_at: string | null
  manager_id: number | null
  is_active: boolean
  last_login_at: string | null
  created_at: string | null
  updated_at: string | null
  deleted_at: string | null
  roles?: Role[]
  permissions?: Permission[]
  // New fields for hierarchy and stats
  manager?: {
    id: number
    name: string
    email: string
  } | null
  subordinates?: User[]
  stats?: {
    visits_count: number
    reports_count: number
    follow_ups_count: number
    subordinates_count: number
  }
  is_manager?: boolean
  hierarchy_depth?: number
}

/**
 * Role Entity
 * Represents a user role with associated permissions
 */
export interface Role {
  id: number
  name: string
  guard_name: string
  created_at: string | null
  updated_at: string | null
  permissions?: Permission[]
}

/**
 * Permission Entity
 * Represents a specific permission that can be assigned to roles or users
 */
export interface Permission {
  id: number
  name: string
  display_name: string | null
  guard_name: string
  parent_id: number | null
  created_at: string | null
  updated_at: string | null
}
