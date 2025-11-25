/**
 * Reminders Service
 * Handles all reminder-related API calls
 */

import { apiClient } from '../client';
import { Reminder, ReminderStats } from '@/domain/entities/reminder.entity';
import {
  CreateReminderRequest,
  UpdateReminderRequest,
  ReminderListParams,
  DueRemindersParams,
  UpcomingRemindersParams,
} from '@/domain/types/reminder.types';
import { PaginatedResponse } from '@/domain/types/common.types';

/**
 * RemindersService
 * Service class for reminder management operations
 */
class RemindersService {
  /**
   * Get paginated list of reminders
   * @param params - Query parameters for filtering and pagination
   * @returns Promise with paginated reminder list
   */
  async getReminders(params?: ReminderListParams): Promise<PaginatedResponse<Reminder>> {
    const response = await apiClient.get<PaginatedResponse<Reminder>>('/v1/reminders', { params });
    return response.data;
  }

  /**
   * Get a single reminder by ID
   * @param id - Reminder ID
   * @returns Promise with reminder data
   */
  async getReminder(id: number): Promise<Reminder> {
    const response = await apiClient.get<Reminder>(`/v1/reminders/${id}`);
    return response.data;
  }

  /**
   * Create a new reminder
   * @param data - Reminder creation data
   * @returns Promise with created reminder
   */
  async createReminder(data: CreateReminderRequest): Promise<Reminder> {
    const response = await apiClient.post<Reminder>('/v1/reminders', data);
    return response.data;
  }

  /**
   * Update an existing reminder
   * @param id - Reminder ID
   * @param data - Reminder update data
   * @returns Promise with updated reminder
   */
  async updateReminder(id: number, data: UpdateReminderRequest): Promise<Reminder> {
    const response = await apiClient.put<Reminder>(`/v1/reminders/${id}`, data);
    return response.data;
  }

  /**
   * Delete a reminder
   * @param id - Reminder ID
   * @returns Promise that resolves when deletion is complete
   */
  async deleteReminder(id: number): Promise<void> {
    await apiClient.delete(`/v1/reminders/${id}`);
  }

  /**
   * Mark a reminder as done
   * @param id - Reminder ID
   * @returns Promise with updated reminder
   */
  async markAsDone(id: number): Promise<Reminder> {
    const response = await apiClient.post<Reminder>(`/v1/reminders/${id}/mark-done`);
    return response.data;
  }

  /**
   * Reactivate a completed reminder
   * @param id - Reminder ID
   * @returns Promise with reactivated reminder
   */
  async reactivate(id: number): Promise<Reminder> {
    const response = await apiClient.post<Reminder>(`/v1/reminders/${id}/reactivate`);
    return response.data;
  }

  /**
   * Get reminders that are due (due date has arrived)
   * @param params - Query parameters for filtering due reminders
   * @returns Promise with list of due reminders
   */
  async getDueReminders(params?: DueRemindersParams): Promise<Reminder[]> {
    const response = await apiClient.get<Reminder[]>('/v1/reminders/due', { params });
    const data = response.data;
    
    // Handle case where API returns paginated response instead of array
    if (data && typeof data === 'object' && 'data' in data && Array.isArray((data as any).data)) {
      return (data as any).data;
    }
    
    // Ensure we always return an array
    return Array.isArray(data) ? data : [];
  }

  /**
   * Get upcoming reminders (due within the next 7 days by default)
   * @param params - Query parameters for filtering upcoming reminders
   * @returns Promise with list of upcoming reminders
   */
  async getUpcomingReminders(params?: UpcomingRemindersParams): Promise<Reminder[]> {
    const response = await apiClient.get<Reminder[]>('/v1/reminders/upcoming', { params });
    return response.data;
  }

  /**
   * Get reminder statistics
   * @returns Promise with reminder stats
   */
  async getStats(): Promise<ReminderStats> {
    const response = await apiClient.get<ReminderStats>('/v1/reminders/stats');
    return response.data;
  }
}

/**
 * Singleton instance of RemindersService
 */
export const remindersService = new RemindersService();
