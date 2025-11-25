import { ProductOwnershipStatus } from '../entities/product.entity'

/**
 * Create Client Product Request
 * Data required to associate a product with a client
 */
export interface CreateClientProductRequest {
  product_id: number
  ownership_status: ProductOwnershipStatus
  competitor_name?: string | null
  acquisition_date?: string | null
  notes?: string | null
}

/**
 * Update Client Product Request
 * Data for updating a client's product association
 */
export interface UpdateClientProductRequest {
  ownership_status?: ProductOwnershipStatus
  competitor_name?: string | null
  acquisition_date?: string | null
  notes?: string | null
}

/**
 * Client Product List Parameters
 * Query parameters for filtering client products
 */
export interface ClientProductListParams {
  client_id?: number
  ownership_status?: ProductOwnershipStatus
  product_id?: number
}

/**
 * Product List Parameters
 * Query parameters for filtering products catalog
 */
export interface ProductListParams {
  page?: number
  per_page?: number
  search?: string
  category?: string
  is_active?: boolean
}
