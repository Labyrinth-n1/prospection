/**
 * Client Type
 * Type of client entity
 */
export type ClientType = 'INDIVIDUAL' | 'COMPANY'

/**
 * Client Status
 * Current status of the client
 */
export type ClientStatus = 'PROSPECT' | 'ACTIVE' | 'INACTIVE' | 'LOST'

/**
 * Client Entity
 * Represents a business entity (individual or company) tracked in the system
 */
export interface Client {
  id: number
  name: string
  contact_name: string | null
  email: string | null
  phone: string | null
  address: string | null
  postal_code: string | null
  city: string | null
  country: string | null
  type: ClientType
  status: ClientStatus
  notes: string | null
  created_at: string | null
  updated_at: string | null
  deleted_at: string | null
}

/**
 * Client Statistics
 * Aggregated statistics for clients
 */
export interface ClientStats {
  total: number
  prospects: number
  active: number
  inactive: number
}
