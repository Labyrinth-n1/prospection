/**
 * Reminder Entity
 * Represents an alert or notification linked to a client, visit, or personal task
 */
export interface Reminder {
  id: number
  user_id: number
  client_id: number | null
  visit_id: number | null
  title: string
  description: string | null
  remind_at: string
  is_done: boolean
  done_at: string | null
  created_at: string | null
  updated_at: string | null
}

/**
 * Reminder Statistics
 * Aggregated statistics for reminders
 */
export interface ReminderStats {
  total: number
  due: number
  upcoming: number
  completed: number
}
