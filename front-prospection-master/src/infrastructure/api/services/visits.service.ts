/**
 * Visits Service
 * Handles all visit-related API calls
 */

import { apiClient } from '../client';
import { Visit, VisitStats } from '@/domain/entities/visit.entity';
import {
  CreateVisitRequest,
  UpdateVisitRequest,
  RescheduleVisitRequest,
  CancelVisitRequest,
  CloseVisitRequest,
  VisitListParams,
} from '@/domain/types/visit.types';
import { PaginatedResponse } from '@/domain/types/common.types';

/**
 * VisitsService
 * Service class for visit management operations
 */
class VisitsService {
  /**
   * Get paginated list of visits
   * @param params - Query parameters for filtering and pagination
   * @returns Promise with paginated visit list
   */
  async getVisits(params?: VisitListParams): Promise<PaginatedResponse<Visit>> {
    const response = await apiClient.get<PaginatedResponse<Visit>>('/v1/visits', { params });
    return response.data;
  }

  /**
   * Get a single visit by ID
   * @param id - Visit ID
   * @param include - Optional relations to include (e.g., 'client,focal_point,assignments')
   * @returns Promise with visit data
   */
  async getVisit(id: number, include?: string): Promise<Visit> {
    const params = include ? { include } : {};
    const response = await apiClient.get<{ success: boolean; data: Visit }>(`/v1/visits/${id}`, { params });
    return response.data.data;
  }

  /**
   * Create a new visit
   * @param data - Visit creation data
   * @returns Promise with created visit
   */
  async createVisit(data: CreateVisitRequest): Promise<Visit> {
    const response = await apiClient.post<{ success: boolean; data: Visit }>('/v1/visits', data);
    return response.data.data;
  }

  /**
   * Update an existing visit
   * @param id - Visit ID
   * @param data - Visit update data
   * @returns Promise with updated visit
   */
  async updateVisit(id: number, data: UpdateVisitRequest): Promise<Visit> {
    const response = await apiClient.put<{ success: boolean; data: Visit }>(`/v1/visits/${id}`, data);
    return response.data.data;
  }

  /**
   * Reschedule a visit
   * @param id - Visit ID
   * @param data - Reschedule data with new scheduled date
   * @returns Promise with updated visit
   */
  async rescheduleVisit(id: number, data: RescheduleVisitRequest): Promise<Visit> {
    const response = await apiClient.post<{ success: boolean; data: Visit }>(`/v1/visits/${id}/reschedule`, data);
    return response.data.data;
  }

  /**
   * Cancel a visit
   * @param id - Visit ID
   * @param reason - Cancellation reason
   * @returns Promise with updated visit
   */
  async cancelVisit(id: number, reason: string): Promise<Visit> {
    const data: CancelVisitRequest = { cancellation_reason: reason };
    const response = await apiClient.post<{ success: boolean; data: Visit }>(`/v1/visits/${id}/cancel`, data);
    return response.data.data;
  }

  /**
   * Close a visit with report
   * @param id - Visit ID
   * @param data - Close visit data including report
   * @returns Promise with updated visit
   */
  async closeVisit(id: number, data: CloseVisitRequest): Promise<Visit> {
    const response = await apiClient.post<{ success: boolean; data: Visit }>(`/v1/visits/${id}/close`, data);
    return response.data.data;
  }

  /**
   * Get visit statistics
   * @returns Promise with visit stats
   */
  async getStats(): Promise<VisitStats> {
    const response = await apiClient.get<{ success: boolean; data: VisitStats }>('/v1/visits/stats');
    return response.data.data;
  }
}

/**
 * Singleton instance of VisitsService
 */
export const visitsService = new VisitsService();
