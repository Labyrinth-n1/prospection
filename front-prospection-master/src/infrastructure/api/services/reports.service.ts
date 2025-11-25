/**
 * Reports Service
 * Handles all visit report-related API calls
 */

import { apiClient } from '../client';
import { VisitReport } from '@/domain/entities/visit.entity';
import {
  CreateVisitReportRequest,
  UpdateVisitReportRequest,
} from '@/domain/types/visit.types';

/**
 * ReportsService
 * Service class for visit report operations
 */
class ReportsService {
  /**
   * Get a report by ID
   * @param id - Report ID
   * @returns Promise with report data
   */
  async getReport(id: number): Promise<VisitReport> {
    const response = await apiClient.get<{ success: boolean; data: VisitReport }>(
      `/v1/reports/${id}`
    );
    return response.data.data;
  }

  /**
   * Get report by visit ID
   * @param visitId - Visit ID
   * @returns Promise with report data or null if not found
   */
  async getReportByVisitId(visitId: number): Promise<VisitReport | null> {
    try {
      const response = await apiClient.get<{ success: boolean; data: VisitReport[] }>(
        `/v1/reports`,
        {
          params: { visit_id: visitId },
        }
      );
      // Return the first report for this visit (should only be one)
      return response.data.data[0] || null;
    } catch (error) {
      return null;
    }
  }

  /**
   * Get reports by client ID
   * @param clientId - Client ID
   * @returns Promise with array of reports
   */
  async getReportsByClientId(clientId: number): Promise<VisitReport[]> {
    try {
      const response = await apiClient.get<{ success: boolean; data: VisitReport[] }>(
        `/v1/reports`,
        {
          params: { client_id: clientId },
        }
      );
      return response.data.data || [];
    } catch (error: any) {
      // Silently handle 403 (permission denied) and 404 (not found)
      if (error?.response?.status === 403 || error?.response?.status === 404) {
        console.warn('Reports access denied or not found for client:', clientId);
        return [];
      }
      return [];
    }
  }

  /**
   * Create a new report
   * @param visitId - Visit ID
   * @param data - Report creation data
   * @returns Promise with created report
   */
  async createReport(visitId: number, data: CreateVisitReportRequest): Promise<VisitReport> {
    const formData = new FormData();
    formData.append('visit_id', visitId.toString());
    formData.append('title', data.title);
    formData.append('content', data.content);

    const response = await apiClient.post<{ success: boolean; data: VisitReport }>(
      '/v1/reports',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data.data;
  }

  /**
   * Update an existing report
   * @param id - Report ID
   * @param data - Report update data
   * @returns Promise with updated report
   */
  async updateReport(id: number, data: UpdateVisitReportRequest): Promise<VisitReport> {
    const formData = new FormData();
    if (data.title) formData.append('title', data.title);
    if (data.content) formData.append('content', data.content);

    const response = await apiClient.post<{ success: boolean; data: VisitReport }>(
      `/v1/reports/${id}`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        params: {
          _method: 'PUT',
        },
      }
    );
    return response.data.data;
  }

  /**
   * Delete a report
   * @param id - Report ID
   * @returns Promise
   */
  async deleteReport(id: number): Promise<void> {
    await apiClient.delete(`/v1/reports/${id}`);
  }
}

/**
 * Singleton instance of ReportsService
 */
export const reportsService = new ReportsService();
