/**
 * Axios HTTP Client
 * Configured with interceptors for authentication and error handling
 */

import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import { apiBaseUrl } from '@/infrastructure/config/env';
import { tokenManager } from '@/infrastructure/auth/token-manager';
import { handleApiError } from './error-handler';

/**
 * Create and configure Axios instance
 */
const createApiClient = (): AxiosInstance => {
  const client = axios.create({
    baseURL: apiBaseUrl,
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    timeout: 30000, // 30 seconds
    paramsSerializer: {
      serialize: (params) => {
        const searchParams = new URLSearchParams();
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            // Convert booleans to 1/0 for Laravel compatibility
            const serializedValue = typeof value === 'boolean' ? (value ? '1' : '0') : String(value);
            searchParams.append(key, serializedValue);
          }
        });
        return searchParams.toString();
      },
    },
  });

  /**
   * Request Interceptor
   * Injects Bearer token into all requests
   */
  client.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      const token = tokenManager.getToken();
      
      if (token && tokenManager.isTokenValid()) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      
      return config;
    },
    (error: AxiosError) => {
      return Promise.reject(error);
    }
  );

  /**
   * Response Interceptor
   * Handles errors globally (401, 403, 422, 429, 500)
   */
  client.interceptors.response.use(
    (response: AxiosResponse) => {
      // Return successful responses as-is
      return response;
    },
    (error: AxiosError) => {
      // Handle errors using centralized error handler
      return handleApiError(error);
    }
  );

  return client;
};

/**
 * Singleton Axios client instance
 * Use this throughout the application for API calls
 */
export const apiClient = createApiClient();
