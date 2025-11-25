/**
 * Visit Management Hooks
 * React Query hooks for visit operations
 */

import {
  useQuery,
  useMutation,
  useQueryClient,
  UseQueryResult,
  UseMutationResult,
} from '@tanstack/react-query';
import { visitsService } from '@/infrastructure/api/services/visits.service';
import { Visit, VisitStats } from '@/domain/entities/visit.entity';
import {
  CreateVisitRequest,
  UpdateVisitRequest,
  RescheduleVisitRequest,
  CloseVisitRequest,
  VisitListParams,
} from '@/domain/types/visit.types';
import { PaginatedResponse } from '@/domain/types/common.types';
import { toast } from 'sonner';
import { usePermissions } from './use-permissions';
import { useMemo } from 'react';

/**
 * Hook for fetching paginated list of visits
 * Automatically applies role-based filtering:
 * - Agents see only visits they are assigned to or created
 * - Managers and admins see all visits in their scope
 * @param params - Query parameters for filtering and pagination
 * @returns Query hook with visit list data
 */
export const useVisits = (
  params?: VisitListParams
): UseQueryResult<PaginatedResponse<Visit>, Error> => {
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
    queryKey: ['visits', filteredParams],
    queryFn: () => visitsService.getVisits(filteredParams),
  });
};

/**
 * Hook for fetching a single visit by ID
 * @param id - Visit ID
 * @param include - Optional relations to include
 * @returns Query hook with visit data
 */
export const useVisit = (id: number, include?: string): UseQueryResult<Visit, Error> => {
  return useQuery({
    queryKey: ['visits', id, include],
    queryFn: () => visitsService.getVisit(id, include || 'client,focal_point,assignments,created_by,lead_user,events,report,follow_ups'),
    enabled: !!id,
  });
};

/**
 * Hook for creating a new visit
 * @returns Mutation hook for visit creation
 */
export const useCreateVisit = (): UseMutationResult<Visit, Error, CreateVisitRequest> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateVisitRequest) => visitsService.createVisit(data),
    onSuccess: () => {
      // Invalidate visits list to refetch with new data
      queryClient.invalidateQueries({ queryKey: ['visits'] });
      toast.success('Visit created successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to create visit');
    },
  });
};

/**
 * Hook for updating an existing visit
 * @returns Mutation hook for visit update
 */
export const useUpdateVisit = (): UseMutationResult<
  Visit,
  Error,
  { id: number; data: UpdateVisitRequest }
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateVisitRequest }) =>
      visitsService.updateVisit(id, data),
    onSuccess: (updatedVisit, variables) => {
      // Update cache with server response
      queryClient.setQueryData(['visits', variables.id], updatedVisit);
      // Invalidate list to refetch
      queryClient.invalidateQueries({ queryKey: ['visits'] });
      toast.success('Visit updated successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update visit');
    },
  });
};

/**
 * Hook for rescheduling a visit
 * @returns Mutation hook for visit rescheduling
 */
export const useRescheduleVisit = (): UseMutationResult<
  Visit,
  Error,
  { id: number; data: RescheduleVisitRequest }
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: RescheduleVisitRequest }) =>
      visitsService.rescheduleVisit(id, data),
    onSuccess: (updatedVisit, variables) => {
      // Update cache with server response
      queryClient.setQueryData(['visits', variables.id], updatedVisit);
      // Invalidate list to refetch
      queryClient.invalidateQueries({ queryKey: ['visits'] });
      toast.success('Visit rescheduled successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to reschedule visit');
    },
  });
};

/**
 * Hook for cancelling a visit
 * @returns Mutation hook for visit cancellation
 */
export const useCancelVisit = (): UseMutationResult<
  Visit,
  Error,
  { id: number; reason: string }
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, reason }: { id: number; reason: string }) =>
      visitsService.cancelVisit(id, reason),
    onMutate: async ({ id }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['visits', id] });

      // Snapshot previous value
      const previousVisit = queryClient.getQueryData<Visit>(['visits', id]);

      // Optimistically update status
      if (previousVisit) {
        queryClient.setQueryData<Visit>(['visits', id], {
          ...previousVisit,
          status: 'CANCELLED',
          cancelled_at: new Date().toISOString(),
        });
      }

      return { previousVisit };
    },
    onError: (error: Error, variables, context) => {
      // Rollback on error
      if (context?.previousVisit) {
        queryClient.setQueryData(['visits', variables.id], context.previousVisit);
      }
      toast.error(error.message || 'Failed to cancel visit');
    },
    onSuccess: (updatedVisit, variables) => {
      // Update cache with server response
      queryClient.setQueryData(['visits', variables.id], updatedVisit);
      toast.success('Visit cancelled successfully');
    },
    onSettled: (_data, _error, variables) => {
      // Refetch to ensure consistency
      queryClient.invalidateQueries({ queryKey: ['visits', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['visits'] });
      queryClient.invalidateQueries({ queryKey: ['visit-stats'] });
    },
  });
};

/**
 * Hook for closing a visit with report
 * @returns Mutation hook for visit closure
 */
export const useCloseVisit = (): UseMutationResult<
  Visit,
  Error,
  { id: number; data: CloseVisitRequest }
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: CloseVisitRequest }) =>
      visitsService.closeVisit(id, data),
    onMutate: async ({ id }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['visits', id] });

      // Snapshot previous value
      const previousVisit = queryClient.getQueryData<Visit>(['visits', id]);

      // Optimistically update status
      if (previousVisit) {
        queryClient.setQueryData<Visit>(['visits', id], {
          ...previousVisit,
          status: 'CLOSED',
          closed_at: new Date().toISOString(),
        });
      }

      return { previousVisit };
    },
    onError: (error: Error, variables, context) => {
      // Rollback on error
      if (context?.previousVisit) {
        queryClient.setQueryData(['visits', variables.id], context.previousVisit);
      }
      toast.error(error.message || 'Failed to close visit');
    },
    onSuccess: (updatedVisit, variables) => {
      // Update cache with server response
      queryClient.setQueryData(['visits', variables.id], updatedVisit);
      toast.success('Visit closed successfully');
    },
    onSettled: (_data, _error, variables) => {
      // Refetch to ensure consistency
      queryClient.invalidateQueries({ queryKey: ['visits', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['visits'] });
      queryClient.invalidateQueries({ queryKey: ['visit-stats'] });
      // Also invalidate follow-ups as closing a visit may create follow-ups
      queryClient.invalidateQueries({ queryKey: ['follow-ups'] });
    },
  });
};

/**
 * Hook for fetching visit statistics
 * @returns Query hook with visit stats
 */
export const useVisitStats = (): UseQueryResult<VisitStats, Error> => {
  return useQuery({
    queryKey: ['visit-stats'],
    queryFn: () => visitsService.getStats(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};
