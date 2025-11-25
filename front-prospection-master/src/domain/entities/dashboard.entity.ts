import { ClientStats } from './client.entity'
import { VisitStats } from './visit.entity'
import { FollowUpStats } from './follow-up.entity'
import { ReminderStats } from './reminder.entity'

/**
 * Activity Type
 * Type of activity in the system
 */
export type ActivityType = 'visit' | 'follow_up' | 'reminder' | 'client'

/**
 * Activity Entity
 * Represents a recent activity in the system
 */
export interface Activity {
  id: number
  type: ActivityType
  title: string
  description: string
  timestamp: string
  user_id: number
}

/**
 * Dashboard Data
 * Aggregated data for the dashboard view
 */
export interface DashboardData {
  client_stats: ClientStats
  visit_stats: VisitStats
  follow_up_stats: FollowUpStats
  reminder_stats: ReminderStats
  recent_activities: Activity[]
}
