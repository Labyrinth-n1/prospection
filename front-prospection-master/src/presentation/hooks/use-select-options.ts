/**
 * Select Options Hooks
 * React Query hooks for dropdown/select options
 */

import { useQuery, UseQueryResult } from '@tanstack/react-query';
import {
  selectOptionsService,
  SelectOption,
  SelectOptionsParams,
} from '@/infrastructure/api/services/select-options.service';

/**
 * Hook for fetching select options
 * @param params - Query parameters
 * @returns Query hook with options data
 */
export const useSelectOptions = (
  params: SelectOptionsParams,
  enabled: boolean = true
): UseQueryResult<SelectOption[], Error> => {
  return useQuery({
    queryKey: ['select-options', params],
    queryFn: () => selectOptionsService.getOptions(params),
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes for reference data
  });
};

/**
 * Convenience hooks for specific types
 */

export const useClientOptions = (search?: string, status?: string) =>
  useSelectOptions({ type: 'clients', search, status });

export const useUserOptions = (activeOnly?: boolean) =>
  useSelectOptions({ type: 'users', ...(activeOnly !== undefined && { active_only: activeOnly }) });

export const useProductOptions = () =>
  useSelectOptions({ type: 'products' });

export const useInsurerOptions = () =>
  useSelectOptions({ type: 'insurers' });

export const useActionTypeOptions = () =>
  useSelectOptions({ type: 'action_types' });

export const useVisitOptions = (clientId?: number) =>
  useSelectOptions({ type: 'visits', client_id: clientId }, !!clientId);

export const useContractOptions = (clientId?: number) =>
  useSelectOptions({ type: 'contracts', client_id: clientId }, !!clientId);

export const useFocalPointOptions = (clientId?: number) =>
  useSelectOptions({ type: 'focal_points', client_id: clientId }, !!clientId);
