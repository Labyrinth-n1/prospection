/**
 * Clients Service
 * Handles all client-related API calls
 */

import { apiClient } from '../client';
import { Client, ClientStats } from '@/domain/entities/client.entity';
import {
  CreateClientRequest,
  UpdateClientRequest,
  ClientListParams,
  ConvertClientResponse,
} from '@/domain/types/client.types';
import { PaginatedResponse } from '@/domain/types/common.types';

/**
 * ClientsService
 * Service class for client management operations
 */
class ClientsService {
  /**
   * Get paginated list of clients
   * @param params - Query parameters for filtering and pagination
   * @returns Promise with paginated client list
   */
  async getClients(params?: ClientListParams): Promise<PaginatedResponse<Client>> {
    const response = await apiClient.get<PaginatedResponse<Client>>('/v1/clients', { params });
    return response.data;
  }

  /**
   * Get a single client by ID
   * @param id - Client ID
   * @returns Promise with client data
   */
  async getClient(id: number): Promise<Client> {
    const response = await apiClient.get<{ success: boolean; data: Client }>(`/v1/clients/${id}`);
    return response.data.data;
  }

  /**
   * Create a new client
   * @param data - Client creation data
   * @returns Promise with created client
   */
  async createClient(data: CreateClientRequest): Promise<Client> {
    const response = await apiClient.post<{ success: boolean; data: Client }>('/v1/clients', data);
    return response.data.data;
  }

  /**
   * Update an existing client
   * @param id - Client ID
   * @param data - Client update data
   * @returns Promise with updated client
   */
  async updateClient(id: number, data: UpdateClientRequest): Promise<Client> {
    const response = await apiClient.put<{ success: boolean; data: Client }>(`/v1/clients/${id}`, data);
    return response.data.data;
  }

  /**
   * Delete a client (soft delete)
   * @param id - Client ID
   * @returns Promise that resolves when deletion is complete
   */
  async deleteClient(id: number): Promise<void> {
    await apiClient.delete(`/v1/clients/${id}`);
  }

  /**
   * Convert a prospect to active client
   * @param id - Client ID
   * @returns Promise with conversion response
   */
  async convertToActive(id: number): Promise<ConvertClientResponse> {
    const response = await apiClient.post<{ success: boolean; data: ConvertClientResponse }>(`/v1/clients/${id}/convert-to-active`);
    return response.data.data;
  }

  /**
   * Get client statistics
   * @returns Promise with client stats
   */
  async getStats(): Promise<ClientStats> {
    const response = await apiClient.get<{ success: boolean; data: ClientStats }>('/v1/clients/stats');
    return response.data.data;
  }
}

/**
 * Singleton instance of ClientsService
 */
export const clientsService = new ClientsService();
