import { FocalPointType } from '../entities/focal-point.entity'

/**
 * Create Focal Point Request
 * Data required to create a new focal point
 */
export interface CreateFocalPointRequest {
  name: string
  type: FocalPointType
  contact_name?: string | null
  role?: string | null
  email?: string | null
  phone?: string | null
  address?: string | null
  postal_code?: string | null
  city?: string | null
  country?: string | null
  notes?: string | null
}

/**
 * Update Focal Point Request
 * Data for updating an existing focal point
 */
export interface UpdateFocalPointRequest {
  name?: string
  type?: FocalPointType
  contact_name?: string | null
  role?: string | null
  email?: string | null
  phone?: string | null
  address?: string | null
  postal_code?: string | null
  city?: string | null
  country?: string | null
  notes?: string | null
}

/**
 * Focal Point List Parameters
 * Query parameters for filtering focal points
 */
export interface FocalPointListParams {
  client_id?: number
  type?: FocalPointType
  search?: string
}
