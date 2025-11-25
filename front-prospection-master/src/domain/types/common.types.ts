/**
 * Pagination Links
 * Links for navigating paginated results
 */
export interface PaginationLinks {
  first: string
  last: string
  prev: string | null
  next: string | null
}

/**
 * Pagination Meta
 * Metadata about paginated results
 */
export interface PaginationMeta {
  current_page: number
  from: number
  last_page: number
  per_page: number
  to: number
  total: number
}

/**
 * Paginated Response
 * Generic type for paginated API responses
 */
export interface PaginatedResponse<T> {
  data: T[]
  meta: PaginationMeta
  links: PaginationLinks
}

/**
 * API Error
 * Standard error response from the API
 */
export interface ApiError {
  message: string
}

/**
 * Validation Error
 * Validation error response with field-specific errors
 */
export interface ValidationError {
  message: string
  errors: Record<string, string[]>
}
