/**
 * Follow-up Action Type
 * Type of commercial action performed or planned
 */
export type FollowUpActionType = 'call' | 'email' | 'visit' | 'meeting' | 'other'

/**
 * Action Type Object
 */
export interface ActionType {
  id: number
  code: string
  label: string
}

/**
 * Next Action
 */
export interface NextAction {
  type: ActionType
  date: string
  is_due: boolean
}

/**
 * Followupable Types
 */
export type FollowupableType = 'visit' | 'client' | 'contract'

/**
 * Followupable Data
 */
export interface Followupable {
  type: FollowupableType
  id: number
  data: any // Can be Visit, Client, or Contract data
}

/**
 * Created By User
 */
export interface CreatedByUser {
  id: number
  name: string
  email: string
}

/**
 * Follow-up Entity
 * Represents a commercial action (completed or planned) associated with a client, visit, or contract
 */
export interface FollowUp {
  id: number
  followupable: Followupable
  created_by: CreatedByUser
  action_type: ActionType
  notes: string
  next_action: NextAction | null
  created_at: string
  updated_at: string
  // Legacy fields for backward compatibility
  visit_id?: number | null
  client_id?: number
  created_by_user_id?: number
  action_type_id?: number
  due_date?: string | null
  completed_at?: string | null
  is_completed?: boolean
}

/**
 * Follow-up Statistics
 * Aggregated statistics for follow-up actions
 */
export interface FollowUpStats {
  total: number
  pending: number
  completed: number
  overdue: number
  due_this_week: number
}
