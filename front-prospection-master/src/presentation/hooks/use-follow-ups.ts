/**
 * Follow-up Actions Management Hooks
 * React Query hooks for follow-up operations
 */

import {
  useQuery,
  useMutation,
  useQueryClient,
  UseQueryResult,
  UseMutationResult,
} from '@tanstack/react-query';
import { followUpsService } from '@/infrastructure/api/services/follow-ups.service';
import { FollowUp, FollowUpStats } from '@/domain/entities/follow-up.entity';
import {
  CreateFollowUpRequest,
  UpdateFollowUpRequest,
  FollowUpListParams,
} from '@/domain/types/follow-up.types';
import { PaginatedResponse } from '@/domain/types/common.types';
import { toast } from 'sonner';

/**
 * Hook for fetching paginated list of follow-ups
 * @param params - Query parameters for filtering and pagination
 * @returns Query hook with follow-up list data
 */
export const useFollowUps = (
  params?: FollowUpListParams
): UseQueryResult<PaginatedResponse<FollowUp>, Error> => {
  return useQuery({
    queryKey: ['follow-ups', params],
    queryFn: () => followUpsService.getFollowUps(params),
  });
};

/**
 * Hook for fetching a single follow-up by ID
 * @param id - Follow-up ID
 * @returns Query hook with follow-up data
 */
export const useFollowUp = (id: number): UseQueryResult<FollowUp, Error> => {
  return useQuery({
    queryKey: ['follow-ups', id],
    queryFn: () => followUpsService.getFollowUp(id),
    enabled: !!id,
  });
};

/**
 * Hook for creating a new follow-up action
 * @returns Mutation hook for follow-up creation
 */
export const useCreateFollowUp = (): UseMutationResult<FollowUp, Error, CreateFollowUpRequest> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateFollowUpRequest) => followUpsService.createFollowUp(data),
    onSuccess: () => {
      // Invalidate follow-ups list to refetch with new data
      queryClient.invalidateQueries({ queryKey: ['follow-ups'] });
      // Invalidate upcoming actions
      queryClient.invalidateQueries({ queryKey: ['follow-ups', 'upcoming'] });
      toast.success('Follow-up action created successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to create follow-up action');
    },
  });
};

/**
 * Hook for updating an existing follow-up action
 * @returns Mutation hook for follow-up update
 */
export const useUpdateFollowUp = (): UseMutationResult<
  FollowUp,
  Error,
  { id: number; data: UpdateFollowUpRequest }
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateFollowUpRequest }) =>
      followUpsService.updateFollowUp(id, data),
    onSuccess: (updatedFollowUp, variables) => {
      // Update cache with server response
      queryClient.setQueryData(['follow-ups', variables.id], updatedFollowUp);
      // Invalidate list to refetch
      queryClient.invalidateQueries({ queryKey: ['follow-ups'] });
      // Invalidate upcoming actions
      queryClient.invalidateQueries({ queryKey: ['follow-ups', 'upcoming'] });
      toast.success('Follow-up action updated successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update follow-up action');
    },
  });
};

/**
 * Hook for deleting a follow-up action
 * @returns Mutation hook for follow-up deletion
 */
export const useDeleteFollowUp = (): UseMutationResult<void, Error, number> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => followUpsService.deleteFollowUp(id),
    onSuccess: (_, id) => {
      // Remove from cache
      queryClient.removeQueries({ queryKey: ['follow-ups', id] });
      // Invalidate list to refetch
      queryClient.invalidateQueries({ queryKey: ['follow-ups'] });
      // Invalidate upcoming actions
      queryClient.invalidateQueries({ queryKey: ['follow-ups', 'upcoming'] });
      toast.success('Follow-up action deleted successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to delete follow-up action');
    },
  });
};

/**
 * Hook for fetching upcoming follow-up actions (with future due dates)
 * @returns Query hook with upcoming follow-ups list
 */
export const useUpcomingActions = (): UseQueryResult<FollowUp[], Error> => {
  return useQuery({
    queryKey: ['follow-ups', 'upcoming'],
    queryFn: () => followUpsService.getUpcomingActions(),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

/**
 * Hook for fetching follow-up statistics
 * @returns Query hook with follow-up stats
 */
export const useFollowUpStats = (): UseQueryResult<FollowUpStats, Error> => {
  return useQuery({
    queryKey: ['follow-up-stats'],
    queryFn: () => followUpsService.getStats(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

/**
 * Hook for marking a follow-up as complete
 * @returns Mutation hook for marking follow-up complete
 */
export const useMarkFollowUpComplete = (): UseMutationResult<
  FollowUp,
  Error,
  { id: number; data: Record<string, any> }
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id }: { id: number; data: Record<string, any> }) =>
      followUpsService.markComplete(id),
    onSuccess: async (updatedFollowUp, variables) => {
      // Update cache with server response
      queryClient.setQueryData(['follow-ups', variables.id], updatedFollowUp);
      // Invalidate all follow-up related queries to force refetch
      await queryClient.invalidateQueries({ queryKey: ['follow-ups'] });
      await queryClient.invalidateQueries({ queryKey: ['follow-up-stats'] });
      // Force refetch to ensure UI is updated
      await queryClient.refetchQueries({ queryKey: ['follow-ups'] });
      toast.success('Follow-up marqué comme terminé');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Erreur lors de la mise à jour du follow-up');
    },
  });
};
