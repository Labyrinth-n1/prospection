/**
 * Visit Status
 * Current status of a visit
 */
export type VisitStatus = 'PLANNED' | 'CANCELLED' | 'CLOSED'

/**
 * User Entity (simplified for nested data)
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
}

/**
 * Visit Entity
 * Represents a scheduled commercial appointment with a client
 */
export interface Visit {
  id: number
  client_id: number
  focal_point_id: number | null
  created_by_user_id: number
  lead_user_id: number | null
  scheduled_at: string
  status: VisitStatus
  reason: string | null
  cancellation_reason: string | null
  cancelled_at: string | null
  closed_at: string | null
  created_at: string | null
  updated_at: string | null
  deleted_at: string | null
  assigned_users?: number[]
  // Nested relations (populated when fetching single visit)
  client?: any
  focal_point?: any
  created_by?: User
  lead_user?: User
  assignments?: any[]
  events?: any[]
  follow_ups?: any[]
  report?: VisitReport
  reminders?: any[]
}

/**
 * Visit Report Outcome
 * Result of the visit
 */
export type VisitReportOutcome = 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL'

/**
 * Visit Report Entity
 * Represents a report documenting visit outcomes
 */
export interface VisitReport {
  id: number
  visit_id: number
  author_user_id: number
  title: string
  content: string
  outcome: VisitReportOutcome
  file_path: string | null
  created_at: string | null
  updated_at: string | null
}

/**
 * Visit Statistics
 * Aggregated statistics for visits
 */
export interface VisitStats {
  total: number
  planned: number
  completed: number
  cancelled: number
  this_week: number
  this_month: number
}
