/**
 * Create Reminder Request
 * Data required to create a new reminder
 */
export interface CreateReminderRequest {
  title: string
  description?: string | null
  remind_at: string
  client_id?: number | null
  visit_id?: number | null
}

/**
 * Update Reminder Request
 * Data for updating an existing reminder
 */
export interface UpdateReminderRequest {
  title?: string
  description?: string | null
  remind_at?: string
  client_id?: number | null
  visit_id?: number | null
}

/**
 * Reminder List Parameters
 * Query parameters for filtering and paginating reminder list
 */
export interface ReminderListParams {
  page?: number
  per_page?: number
  client_id?: number
  visit_id?: number
  is_done?: boolean
  from_date?: string
  to_date?: string
  search?: string
  sort_by?: 'remind_at' | 'created_at'
  sort_order?: 'asc' | 'desc'
}

/**
 * Mark Reminder Done Request
 * Data for marking a reminder as done
 */
export interface MarkReminderDoneRequest {
  notes?: string
}

/**
 * Reactivate Reminder Request
 * Data for reactivating a completed reminder
 */
export interface ReactivateReminderRequest {
  remind_at: string
}

/**
 * Due Reminders Parameters
 * Query parameters for filtering due reminders
 */
export interface DueRemindersParams {
  user_id?: number
}

/**
 * Upcoming Reminders Parameters
 * Query parameters for filtering upcoming reminders
 */
export interface UpcomingRemindersParams {
  days_ahead?: number
  user_id?: number
}
