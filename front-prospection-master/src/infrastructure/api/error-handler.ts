/**
 * API Error Handler
 * Centralized error handling for API requests with toast notifications
 */

import { AxiosError } from 'axios';
import { toast } from 'sonner';
import { tokenManager } from '@/infrastructure/auth/token-manager';

/**
 * API Error response structure
 */
export interface ApiError {
  message: string;
}

/**
 * Validation Error response structure (422 errors)
 */
export interface ValidationError {
  message: string;
  errors: Record<string, string[]>;
}

/**
 * Handle API errors with appropriate user feedback
 * @param error - Axios error object
 * @throws The original error after handling
 */
export const handleApiError = (error: AxiosError): never => {
  if (error.response) {
    const status = error.response.status;
    const data = error.response.data as ApiError | ValidationError;
    const url = error.config?.url || '';

    switch (status) {
      case 401:
        // Unauthorized - token expired or invalid
        // Don't redirect if it's a login attempt (let the login page handle it)
        if (!url.includes('/auth/login') && !url.includes('/auth/register')) {
          toast.error('Session expired. Please login again.');
          tokenManager.clearToken();
          window.location.href = '/login';
        } else {
          // For login/register, show the actual error message from the API
          toast.error(data.message || 'Invalid credentials.');
        }
        break;

      case 403:
        // Forbidden - insufficient permissions
        // Don't show toast for reports endpoint (optional feature)
        if (!url.includes('/reports')) {
          toast.error('You do not have permission to perform this action.');
        }
        break;

      case 404:
        // Not found
        toast.error('Resource not found.');
        break;

      case 422:
        // Validation errors - handled by forms, but show generic message
        if ('errors' in data) {
          const validationError = data as ValidationError;
          toast.error(validationError.message || 'Validation failed. Please check your input.');
        } else {
          toast.error('Validation failed. Please check your input.');
        }
        break;

      case 429:
        // Too many requests - rate limiting
        toast.error('Too many requests. Please try again later.');
        break;

      case 500:
      case 502:
      case 503:
      case 504:
        // Server errors
        toast.error('Server error. Please try again later.');
        break;

      default:
        // Generic error message
        toast.error(data.message || 'An unexpected error occurred.');
    }
  } else if (error.request) {
    // Network error - request was made but no response received
    toast.error('Network error. Please check your connection.');
  } else {
    // Something else happened
    toast.error('An unexpected error occurred.');
  }

  throw error;
};

/**
 * Extract validation errors from a 422 response
 * @param error - Axios error object
 * @returns Record of field names to error messages, or null if not a validation error
 */
export const extractValidationErrors = (
  error: AxiosError
): Record<string, string[]> | null => {
  if (error.response?.status === 422) {
    const data = error.response.data as ValidationError;
    if ('errors' in data) {
      return data.errors;
    }
  }
  return null;
};
