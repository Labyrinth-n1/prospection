/**
 * Focal Points Service
 * Handles all focal point-related API calls
 */

import { apiClient } from '../client';
import { FocalPoint } from '@/domain/entities/focal-point.entity';
import {
  CreateFocalPointRequest,
  UpdateFocalPointRequest,
  FocalPointListParams,
} from '@/domain/types/focal-point.types';

/**
 * FocalPointsService
 * Service class for focal point management operations
 */
class FocalPointsService {
  /**
   * Get list of focal points for a client
   * @param clientId - Client ID
   * @param params - Optional query parameters for filtering
   * @returns Promise with focal points list
   */
  async getFocalPoints(clientId: number, params?: FocalPointListParams): Promise<FocalPoint[]> {
    const response = await apiClient.get<{ data: FocalPoint[] } | FocalPoint[]>(`/v1/clients/${clientId}/focal-points`, { params });
    // Handle both wrapped and unwrapped responses
    const data = response.data;
    console.log('Focal Points API Response:', data);
    
    // Check if data is wrapped in a 'data' property
    if (data && typeof data === 'object' && 'data' in data && Array.isArray((data as any).data)) {
      console.log('Returning wrapped data:', (data as any).data);
      return (data as any).data;
    }
    
    // Check if data is already an array
    if (Array.isArray(data)) {
      console.log('Returning array data:', data);
      return data;
    }
    
    // Fallback: return empty array if data structure is unexpected
    console.warn('Unexpected focal points data structure:', data);
    return [];
  }

  /**
   * Get a single focal point by ID
   * @param clientId - Client ID
   * @param id - Focal point ID
   * @returns Promise with focal point data
   */
  async getFocalPoint(clientId: number, id: number): Promise<FocalPoint> {
    const response = await apiClient.get<FocalPoint>(`/v1/clients/${clientId}/focal-points/${id}`);
    return response.data;
  }

  /**
   * Create a new focal point for a client
   * @param clientId - Client ID
   * @param data - Focal point creation data
   * @returns Promise with created focal point
   */
  async createFocalPoint(clientId: number, data: CreateFocalPointRequest): Promise<FocalPoint> {
    const response = await apiClient.post<FocalPoint>(`/v1/clients/${clientId}/focal-points`, data);
    return response.data;
  }

  /**
   * Update an existing focal point
   * @param clientId - Client ID
   * @param id - Focal point ID
   * @param data - Focal point update data
   * @returns Promise with updated focal point
   */
  async updateFocalPoint(clientId: number, id: number, data: UpdateFocalPointRequest): Promise<FocalPoint> {
    const response = await apiClient.put<FocalPoint>(`/v1/clients/${clientId}/focal-points/${id}`, data);
    return response.data;
  }

  /**
   * Delete a focal point (soft delete)
   * @param clientId - Client ID
   * @param id - Focal point ID
   * @returns Promise that resolves when deletion is complete
   */
  async deleteFocalPoint(clientId: number, id: number): Promise<void> {
    await apiClient.delete(`/v1/clients/${clientId}/focal-points/${id}`);
  }
}

/**
 * Singleton instance of FocalPointsService
 */
export const focalPointsService = new FocalPointsService();
