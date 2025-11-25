/**
 * Focal Points Management Hooks
 * React Query hooks for focal point operations
 */

import {
  useQuery,
  useMutation,
  useQueryClient,
  UseQueryResult,
  UseMutationResult,
} from '@tanstack/react-query';
import { focalPointsService } from '@/infrastructure/api/services/focal-points.service';
import { FocalPoint } from '@/domain/entities/focal-point.entity';
import {
  CreateFocalPointRequest,
  UpdateFocalPointRequest,
  FocalPointListParams,
} from '@/domain/types/focal-point.types';
import { toast } from 'sonner';

/**
 * Hook for fetching focal points for a client
 * @param clientId - Client ID
 * @param params - Optional query parameters for filtering
 * @returns Query hook with focal points list
 */
export const useFocalPoints = (
  clientId: number,
  params?: FocalPointListParams
): UseQueryResult<FocalPoint[], Error> => {
  return useQuery({
    queryKey: ['focal-points', clientId, params],
    queryFn: () => focalPointsService.getFocalPoints(clientId, params),
    enabled: !!clientId,
  });
};

/**
 * Hook for fetching a single focal point by ID
 * @param clientId - Client ID
 * @param id - Focal point ID
 * @returns Query hook with focal point data
 */
export const useFocalPoint = (
  clientId: number,
  id: number
): UseQueryResult<FocalPoint, Error> => {
  return useQuery({
    queryKey: ['focal-points', clientId, id],
    queryFn: () => focalPointsService.getFocalPoint(clientId, id),
    enabled: !!clientId && !!id,
  });
};

/**
 * Hook for creating a new focal point
 * @returns Mutation hook for focal point creation
 */
export const useCreateFocalPoint = (): UseMutationResult<
  FocalPoint,
  Error,
  { clientId: number; data: CreateFocalPointRequest }
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ clientId, data }: { clientId: number; data: CreateFocalPointRequest }) =>
      focalPointsService.createFocalPoint(clientId, data),
    onSuccess: (_newFocalPoint, variables) => {
      // Invalidate focal points list for this client
      queryClient.invalidateQueries({ queryKey: ['focal-points', variables.clientId] });
      toast.success('Focal point created successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to create focal point');
    },
  });
};

/**
 * Hook for updating an existing focal point
 * @returns Mutation hook for focal point update
 */
export const useUpdateFocalPoint = (): UseMutationResult<
  FocalPoint,
  Error,
  { clientId: number; id: number; data: UpdateFocalPointRequest }
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      clientId,
      id,
      data,
    }: {
      clientId: number;
      id: number;
      data: UpdateFocalPointRequest;
    }) => focalPointsService.updateFocalPoint(clientId, id, data),
    onSuccess: (updatedFocalPoint, variables) => {
      // Update cache with server response
      queryClient.setQueryData(
        ['focal-points', variables.clientId, variables.id],
        updatedFocalPoint
      );
      // Invalidate list to refetch
      queryClient.invalidateQueries({ queryKey: ['focal-points', variables.clientId] });
      toast.success('Focal point updated successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update focal point');
    },
  });
};

/**
 * Hook for deleting a focal point
 * @returns Mutation hook for focal point deletion
 */
export const useDeleteFocalPoint = (): UseMutationResult<
  void,
  Error,
  { clientId: number; id: number }
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ clientId, id }: { clientId: number; id: number }) =>
      focalPointsService.deleteFocalPoint(clientId, id),
    onSuccess: (_, variables) => {
      // Remove from cache
      queryClient.removeQueries({ queryKey: ['focal-points', variables.clientId, variables.id] });
      // Invalidate list to refetch
      queryClient.invalidateQueries({ queryKey: ['focal-points', variables.clientId] });
      toast.success('Focal point deleted successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to delete focal point');
    },
  });
};
