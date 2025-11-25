import { FollowUpActionType } from '../entities/follow-up.entity'

/**
 * Create Follow-up Request
 * Data required to create a new follow-up action
 */
export interface CreateFollowUpRequest {
  followupable_type: 'Visit' | 'Client' | 'ClientContract'
  followupable_id: number
  action_type_id: number
  notes: string
  next_action_type_id?: number | null
  next_action_date?: string | null
  // Legacy fields for backward compatibility
  client_id?: number
  visit_id?: number | null
  due_date?: string | null
}

/**
 * Update Follow-up Request
 * Data for updating an existing follow-up action
 */
export interface UpdateFollowUpRequest {
  action_type_id?: number
  notes?: string
  next_action_type_id?: number | null
  next_action_date?: string | null
  // Legacy fields
  due_date?: string | null
  is_completed?: boolean
}

/**
 * Follow-up List Parameters
 * Query parameters for filtering and paginating follow-up list
 */
export interface FollowUpListParams {
  page?: number
  per_page?: number
  client_id?: number
  visit_id?: number
  action_type?: FollowUpActionType
  is_completed?: boolean
  created_by?: number
  from_date?: string
  to_date?: string
  search?: string
  sort_by?: 'due_date' | 'created_at' | 'updated_at' | 'completed_at'
  sort_order?: 'asc' | 'desc'
}

/**
 * Mark Follow-up Complete Request
 * Data for marking a follow-up as completed
 */
export interface MarkFollowUpCompleteRequest {
  completed_at?: string
}
