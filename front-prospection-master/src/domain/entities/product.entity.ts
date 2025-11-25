/**
 * Product Ownership Status
 * Indicates who owns the product at the client
 */
export type ProductOwnershipStatus = 'owned_by_us' | 'owned_by_competitor' | 'opportunity'

/**
 * Product Entity
 * Represents a product in the catalog
 */
export interface Product {
  id: number
  code: string
  name: string
  description: string | null
  category: string | null
  is_active: boolean
  created_at: string | null
  updated_at: string | null
}

/**
 * Client Product Entity
 * Represents a product associated with a client and its ownership status
 */
export interface ClientProduct {
  id: number
  client_id: number
  product_id: number
  product_name: string
  product_type: string
  ownership_status: ProductOwnershipStatus
  competitor_name: string | null
  acquisition_date: string | null
  notes: string | null
  created_at: string | null
  updated_at: string | null
}
