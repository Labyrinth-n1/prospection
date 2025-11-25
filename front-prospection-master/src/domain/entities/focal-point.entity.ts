/**
 * Focal Point Type
 * Type of focal point (site, contact, or both)
 */
export type FocalPointType = 'SITE' | 'CONTACT' | 'MIXED'

/**
 * Focal Point Entity
 * Represents a contact person or site location associated with a client
 */
export interface FocalPoint {
  id: number
  client_id: number
  name: string
  type: FocalPointType
  contact_name: string | null
  role: string | null
  email: string | null
  phone: string | null
  address: string | null
  postal_code: string | null
  city: string | null
  country: string | null
  notes: string | null
  created_at: string | null
  updated_at: string | null
}
