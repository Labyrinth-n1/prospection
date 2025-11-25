import { ClientType, ClientStatus } from '../entities/client.entity'

/**
 * Create Client Request
 * Data required to create a new client
 */
export interface CreateClientRequest {
  name: string
  type: ClientType
  status: ClientStatus
  contact_name?: string | null
  email?: string | null
  phone?: string | null
  address?: string | null
  postal_code?: string | null
  city?: string | null
  country?: string | null
  notes?: string | null
}

/**
 * Update Client Request
 * Data for updating an existing client
 */
export interface UpdateClientRequest {
  name?: string
  type?: ClientType
  status?: ClientStatus
  contact_name?: string | null
  email?: string | null
  phone?: string | null
  address?: string | null
  postal_code?: string | null
  city?: string | null
  country?: string | null
  notes?: string | null
}

/**
 * Client List Parameters
 * Query parameters for filtering and paginating client list
 */
export interface ClientListParams {
  page?: number
  per_page?: number
  search?: string
  type?: ClientType
  status?: ClientStatus
  assigned_to?: number
  sort_by?: 'name' | 'created_at' | 'updated_at'
  sort_order?: 'asc' | 'desc'
}

/**
 * Convert Client Response
 * Response after converting a prospect to active client
 */
export interface ConvertClientResponse {
  success: boolean
  client: {
    id: number
    status: ClientStatus
  }
}
