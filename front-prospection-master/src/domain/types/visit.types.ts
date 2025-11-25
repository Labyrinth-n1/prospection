import { VisitStatus } from '../entities/visit.entity'

/**
 * Create Visit Request
 * Data required to create a new visit
 */
export interface CreateVisitRequest {
  client_id: number
  focal_point_id?: number | null
  scheduled_at: string
  reason?: string | null
  status?: VisitStatus
  lead_user_id?: number | null
  assigned_users?: number[]
}

/**
 * Update Visit Request
 * Data for updating an existing visit
 */
export interface UpdateVisitRequest {
  client_id?: number
  focal_point_id?: number | null
  scheduled_at?: string
  reason?: string | null
  status?: VisitStatus
  lead_user_id?: number | null
  assigned_users?: number[]
}

/**
 * Reschedule Visit Request
 * Data required to reschedule a visit
 */
export interface RescheduleVisitRequest {
  scheduled_at: string
  comment?: string | null
}

/**
 * Cancel Visit Request
 * Data required to cancel a visit
 */
export interface CancelVisitRequest {
  cancellation_reason: string
}

/**
 * Close Visit Request
 * Data required to close a visit with report
 */
export interface CloseVisitRequest {
  report: {
    content: string
    outcome: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL'
  }
  next_actions?: {
    action_type_id: number
    notes?: string
    due_date?: string
  }[]
}

/**
 * Visit List Parameters
 * Query parameters for filtering and paginating visit list
 */
export interface VisitListParams {
  page?: number
  per_page?: number
  client_id?: number
  status?: VisitStatus
  assigned_to?: number
  lead_user_id?: number
  from_date?: string
  to_date?: string
  search?: string
  sort_by?: 'scheduled_at' | 'created_at' | 'updated_at'
  sort_order?: 'asc' | 'desc'
  include?: string
}

/**
 * Create Visit Report Request
 * Data required to create a visit report
 */
export interface CreateVisitReportRequest {
  title: string
  content: string
}

/**
 * Update Visit Report Request
 * Data for updating a visit report
 */
export interface UpdateVisitReportRequest {
  title?: string
  content?: string
}
