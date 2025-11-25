/**
 * Follow-ups Service
 * Handles all follow-up action-related API calls
 */

import { apiClient } from '../client';
import { FollowUp, FollowUpStats } from '@/domain/entities/follow-up.entity';
import {
  CreateFollowUpRequest,
  UpdateFollowUpRequest,
  FollowUpListParams,
} from '@/domain/types/follow-up.types';
import { PaginatedResponse } from '@/domain/types/common.types';

/**
 * FollowUpsService
 * Service class for follow-up action management operations
 */
class FollowUpsService {
  /**
   * Get paginated list of follow-ups
   * @param params - Query parameters for filtering and pagination
   * @returns Promise with paginated follow-up list
   */
  async getFollowUps(params?: FollowUpListParams): Promise<PaginatedResponse<FollowUp>> {
    const response = await apiClient.get<PaginatedResponse<FollowUp>>('/v1/follow-ups', { params });
    return response.data;
  }

  /**
   * Get a single follow-up by ID
   * @param id - Follow-up ID
   * @returns Promise with follow-up data
   */
  async getFollowUp(id: number): Promise<FollowUp> {
    const response = await apiClient.get<{ success: boolean; data: FollowUp }>(`/v1/follow-ups/${id}`);
    return response.data.data;
  }

  /**
   * Create a new follow-up action
   * @param data - Follow-up creation data
   * @returns Promise with created follow-up
   */
  async createFollowUp(data: CreateFollowUpRequest): Promise<FollowUp> {
    const response = await apiClient.post<{ success: boolean; data: FollowUp }>('/v1/follow-ups', data);
    return response.data.data;
  }

  /**
   * Update an existing follow-up action
   * @param id - Follow-up ID
   * @param data - Follow-up update data
   * @returns Promise with updated follow-up
   */
  async updateFollowUp(id: number, data: UpdateFollowUpRequest): Promise<FollowUp> {
    const response = await apiClient.put<{ success: boolean; data: FollowUp }>(`/v1/follow-ups/${id}`, data);
    return response.data.data;
  }

  /**
   * Delete a follow-up action
   * @param id - Follow-up ID
   * @returns Promise that resolves when deletion is complete
   */
  async deleteFollowUp(id: number): Promise<void> {
    await apiClient.delete(`/v1/follow-ups/${id}`);
  }

  /**
   * Get upcoming follow-up actions (with future due dates)
   * @returns Promise with list of upcoming follow-ups
   */
  async getUpcomingActions(): Promise<FollowUp[]> {
    const response = await apiClient.get<{ success: boolean; data: FollowUp[] }>('/v1/follow-ups/upcoming-actions');
    return response.data.data;
  }

  /**
   * Get follow-up statistics
   * @returns Promise with follow-up stats
   */
  async getStats(): Promise<FollowUpStats> {
    const response = await apiClient.get<{ success: boolean; data: FollowUpStats }>('/v1/follow-ups/stats');
    return response.data.data;
  }

  /**
   * Mark a follow-up as complete
   * @param id - Follow-up ID
   * @returns Promise with updated follow-up
   */
  async markComplete(id: number): Promise<FollowUp> {
    const response = await apiClient.post<{ success: boolean; data: FollowUp }>(`/v1/follow-ups/${id}/complete`);
    return response.data.data;
  }
}

/**
 * Singleton instance of FollowUpsService
 */
export const followUpsService = new FollowUpsService();
