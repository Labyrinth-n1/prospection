/**
 * Client Management Hooks
 * React Query hooks for client operations
 */

import {
  useQuery,
  useMutation,
  useQueryClient,
  UseQueryResult,
  UseMutationResult,
} from '@tanstack/react-query';
import { clientsService } from '@/infrastructure/api/services/clients.service';
import { Client, ClientStats } from '@/domain/entities/client.entity';
import {
  CreateClientRequest,
  UpdateClientRequest,
  ClientListParams,
  ConvertClientResponse,
} from '@/domain/types/client.types';
import { PaginatedResponse } from '@/domain/types/common.types';
import { toast } from 'sonner';
import { usePermissions } from './use-permissions';
import { useMemo } from 'react';

/**
 * Hook for fetching paginated list of clients
 * Automatically applies role-based filtering:
 * - Agents see only their assigned clients
 * - Managers and admins see all clients in their scope
 * @param params - Query parameters for filtering and pagination
 * @returns Query hook with client list data
 */
export const useClients = (
  params?: ClientListParams
): UseQueryResult<PaginatedResponse<Client>, Error> => {
  const { user, canViewOwnDataOnly } = usePermissions();

  // Apply role-based filtering
  const filteredParams = useMemo(() => {
    const baseParams = { ...params };

    // If user can only view their own data (agent), filter by assigned user
    if (canViewOwnDataOnly && user) {
      // Only apply the filter if not already specified
      if (!baseParams.assigned_to) {
        baseParams.assigned_to = user.id;
      }
    }

    return baseParams;
  }, [params, canViewOwnDataOnly, user]);

  return useQuery({
    queryKey: ['clients', filteredParams],
    queryFn: () => clientsService.getClients(filteredParams),
  });
};

/**
 * Hook for fetching a single client by ID
 * @param id - Client ID
 * @returns Query hook with client data
 */
export const useClient = (id: number): UseQueryResult<Client, Error> => {
  return useQuery({
    queryKey: ['clients', id],
    queryFn: () => clientsService.getClient(id),
    enabled: !!id,
  });
};

/**
 * Hook for creating a new client
 * @returns Mutation hook for client creation
 */
export const useCreateClient = (): UseMutationResult<Client, Error, CreateClientRequest> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateClientRequest) => clientsService.createClient(data),
    onSuccess: () => {
      // Invalidate clients list to refetch with new data
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      toast.success('Client created successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to create client');
    },
  });
};

/**
 * Hook for updating an existing client
 * @returns Mutation hook for client update
 */
export const useUpdateClient = (): UseMutationResult<
  Client,
  Error,
  { id: number; data: UpdateClientRequest }
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateClientRequest }) =>
      clientsService.updateClient(id, data),
    onMutate: async ({ id, data }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['clients', id] });

      // Snapshot previous value
      const previousClient = queryClient.getQueryData<Client>(['clients', id]);

      // Optimistically update
      if (previousClient) {
        queryClient.setQueryData<Client>(['clients', id], {
          ...previousClient,
          ...data,
          updated_at: new Date().toISOString(),
        });
      }

      return { previousClient };
    },
    onError: (error: Error, variables, context) => {
      // Rollback on error
      if (context?.previousClient) {
        queryClient.setQueryData(['clients', variables.id], context.previousClient);
      }
      toast.error(error.message || 'Failed to update client');
    },
    onSuccess: (updatedClient, variables) => {
      // Update cache with server response
      queryClient.setQueryData(['clients', variables.id], updatedClient);
      toast.success('Client updated successfully');
    },
    onSettled: (_data, _error, variables) => {
      // Refetch to ensure consistency
      queryClient.invalidateQueries({ queryKey: ['clients', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['clients'] });
    },
  });
};

/**
 * Hook for deleting a client
 * @returns Mutation hook for client deletion
 */
export const useDeleteClient = (): UseMutationResult<void, Error, number> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => clientsService.deleteClient(id),
    onSuccess: (_, id) => {
      // Remove from cache
      queryClient.removeQueries({ queryKey: ['clients', id] });
      // Invalidate list to refetch
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      toast.success('Client deleted successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to delete client');
    },
  });
};

/**
 * Hook for converting a prospect to active client
 * @returns Mutation hook for client conversion
 */
export const useConvertToActive = (): UseMutationResult<ConvertClientResponse, Error, number> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => clientsService.convertToActive(id),
    onMutate: async (id) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['clients', id] });

      // Snapshot previous value
      const previousClient = queryClient.getQueryData<Client>(['clients', id]);

      // Optimistically update status
      if (previousClient) {
        queryClient.setQueryData<Client>(['clients', id], {
          ...previousClient,
          status: 'ACTIVE',
          updated_at: new Date().toISOString(),
        });
      }

      return { previousClient };
    },
    onError: (error: Error, id, context) => {
      // Rollback on error
      if (context?.previousClient) {
        queryClient.setQueryData(['clients', id], context.previousClient);
      }
      toast.error(error.message || 'Failed to convert client to active');
    },
    onSuccess: (response, id) => {
      // Update cache with server response
      if (response.client) {
        queryClient.setQueryData(['clients', id], response.client);
      }
      toast.success('Client converted to active successfully');
    },
    onSettled: (_data, _error, id) => {
      // Refetch to ensure consistency
      queryClient.invalidateQueries({ queryKey: ['clients', id] });
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      queryClient.invalidateQueries({ queryKey: ['client-stats'] });
    },
  });
};

/**
 * Hook for fetching client statistics
 * @returns Query hook with client stats
 */
export const useClientStats = (): UseQueryResult<ClientStats, Error> => {
  return useQuery({
    queryKey: ['client-stats'],
    queryFn: () => clientsService.getStats(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};
