/**
 * Select Options Service
 * Handles API calls for dropdown/select options
 */

import { apiClient } from '../client';

export type SelectOptionType =
  | 'clients'
  | 'visits'
  | 'users'
  | 'products'
  | 'insurers'
  | 'action_types'
  | 'contracts'
  | 'focal_points';

export interface SelectOption {
  value: number;
  label: string;
  meta?: Record<string, any>;
}

export interface SelectOptionsParams {
  type: SelectOptionType;
  search?: string;
  status?: string;
  client_id?: number;
  active_only?: boolean;
  limit?: number;
}

export interface SelectOptionsResponse {
  success: boolean;
  data: SelectOption[];
  meta: {
    count: number;
    type: string;
  };
}

class SelectOptionsService {
  async getOptions(params: SelectOptionsParams): Promise<SelectOption[]> {
    const response = await apiClient.get<SelectOptionsResponse>('/v1/select-options', { params });
    return response.data.data;
  }
}

export const selectOptionsService = new SelectOptionsService();
