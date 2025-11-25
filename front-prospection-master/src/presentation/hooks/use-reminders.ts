/**
 * Reminder Management Hooks
 * React Query hooks for reminder operations
 */

import {
  useQuery,
  useMutation,
  useQueryClient,
  UseQueryResult,
  UseMutationResult,
} from '@tanstack/react-query';
import { remindersService } from '@/infrastructure/api/services/reminders.service';
import { Reminder, ReminderStats } from '@/domain/entities/reminder.entity';
import {
  CreateReminderRequest,
  UpdateReminderRequest,
  ReminderListParams,
  DueRemindersParams,
  UpcomingRemindersParams,
} from '@/domain/types/reminder.types';
import { PaginatedResponse } from '@/domain/types/common.types';
import { toast } from 'sonner';

/**
 * Hook for fetching paginated list of reminders
 * @param params - Query parameters for filtering and pagination
 * @returns Query hook with reminder list data
 */
export const useReminders = (
  params?: ReminderListParams
): UseQueryResult<PaginatedResponse<Reminder>, Error> => {
  return useQuery({
    queryKey: ['reminders', params],
    queryFn: () => remindersService.getReminders(params),
  });
};

/**
 * Hook for fetching a single reminder by ID
 * @param id - Reminder ID
 * @returns Query hook with reminder data
 */
export const useReminder = (id: number): UseQueryResult<Reminder, Error> => {
  return useQuery({
    queryKey: ['reminders', id],
    queryFn: () => remindersService.getReminder(id),
    enabled: !!id,
  });
};

/**
 * Hook for creating a new reminder
 * @returns Mutation hook for reminder creation
 */
export const useCreateReminder = (): UseMutationResult<Reminder, Error, CreateReminderRequest> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateReminderRequest) => remindersService.createReminder(data),
    onSuccess: () => {
      // Invalidate reminders list to refetch with new data
      queryClient.invalidateQueries({ queryKey: ['reminders'] });
      // Invalidate due and upcoming reminders
      queryClient.invalidateQueries({ queryKey: ['reminders', 'due'] });
      queryClient.invalidateQueries({ queryKey: ['reminders', 'upcoming'] });
      toast.success('Reminder created successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to create reminder');
    },
  });
};

/**
 * Hook for updating an existing reminder
 * @returns Mutation hook for reminder update
 */
export const useUpdateReminder = (): UseMutationResult<
  Reminder,
  Error,
  { id: number; data: UpdateReminderRequest }
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateReminderRequest }) =>
      remindersService.updateReminder(id, data),
    onSuccess: (updatedReminder, variables) => {
      // Update cache with server response
      queryClient.setQueryData(['reminders', variables.id], updatedReminder);
      // Invalidate list to refetch
      queryClient.invalidateQueries({ queryKey: ['reminders'] });
      // Invalidate due and upcoming reminders
      queryClient.invalidateQueries({ queryKey: ['reminders', 'due'] });
      queryClient.invalidateQueries({ queryKey: ['reminders', 'upcoming'] });
      toast.success('Reminder updated successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update reminder');
    },
  });
};

/**
 * Hook for deleting a reminder
 * @returns Mutation hook for reminder deletion
 */
export const useDeleteReminder = (): UseMutationResult<void, Error, number> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => remindersService.deleteReminder(id),
    onSuccess: (_, id) => {
      // Remove from cache
      queryClient.removeQueries({ queryKey: ['reminders', id] });
      // Invalidate list to refetch
      queryClient.invalidateQueries({ queryKey: ['reminders'] });
      // Invalidate due and upcoming reminders
      queryClient.invalidateQueries({ queryKey: ['reminders', 'due'] });
      queryClient.invalidateQueries({ queryKey: ['reminders', 'upcoming'] });
      toast.success('Reminder deleted successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to delete reminder');
    },
  });
};

/**
 * Hook for marking a reminder as done
 * @returns Mutation hook for marking reminder as done
 */
export const useMarkReminderDone = (): UseMutationResult<Reminder, Error, number> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => remindersService.markAsDone(id),
    onMutate: async (id) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['reminders', id] });

      // Snapshot previous value
      const previousReminder = queryClient.getQueryData<Reminder>(['reminders', id]);

      // Optimistically update
      if (previousReminder) {
        queryClient.setQueryData<Reminder>(['reminders', id], {
          ...previousReminder,
          is_done: true,
          done_at: new Date().toISOString(),
        });
      }

      return { previousReminder };
    },
    onError: (error: Error, id, context) => {
      // Rollback on error
      if (context?.previousReminder) {
        queryClient.setQueryData(['reminders', id], context.previousReminder);
      }
      toast.error(error.message || 'Failed to mark reminder as done');
    },
    onSuccess: (updatedReminder, id) => {
      // Update cache with server response
      queryClient.setQueryData(['reminders', id], updatedReminder);
      toast.success('Reminder marked as done');
    },
    onSettled: (_data, _error, id) => {
      // Refetch to ensure consistency
      queryClient.invalidateQueries({ queryKey: ['reminders', id] });
      queryClient.invalidateQueries({ queryKey: ['reminders'] });
      queryClient.invalidateQueries({ queryKey: ['reminders', 'due'] });
      queryClient.invalidateQueries({ queryKey: ['reminders', 'upcoming'] });
      queryClient.invalidateQueries({ queryKey: ['reminder-stats'] });
    },
  });
};

/**
 * Hook for reactivating a completed reminder
 * @returns Mutation hook for reactivating reminder
 */
export const useReactivateReminder = (): UseMutationResult<Reminder, Error, number> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => remindersService.reactivate(id),
    onMutate: async (id) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['reminders', id] });

      // Snapshot previous value
      const previousReminder = queryClient.getQueryData<Reminder>(['reminders', id]);

      // Optimistically update
      if (previousReminder) {
        queryClient.setQueryData<Reminder>(['reminders', id], {
          ...previousReminder,
          is_done: false,
          done_at: null,
        });
      }

      return { previousReminder };
    },
    onError: (error: Error, id, context) => {
      // Rollback on error
      if (context?.previousReminder) {
        queryClient.setQueryData(['reminders', id], context.previousReminder);
      }
      toast.error(error.message || 'Failed to reactivate reminder');
    },
    onSuccess: (updatedReminder, id) => {
      // Update cache with server response
      queryClient.setQueryData(['reminders', id], updatedReminder);
      toast.success('Reminder reactivated successfully');
    },
    onSettled: (_data, _error, id) => {
      // Refetch to ensure consistency
      queryClient.invalidateQueries({ queryKey: ['reminders', id] });
      queryClient.invalidateQueries({ queryKey: ['reminders'] });
      queryClient.invalidateQueries({ queryKey: ['reminders', 'due'] });
      queryClient.invalidateQueries({ queryKey: ['reminders', 'upcoming'] });
      queryClient.invalidateQueries({ queryKey: ['reminder-stats'] });
    },
  });
};

/**
 * Hook for fetching due reminders (due date has arrived)
 * @param params - Optional query parameters for filtering
 * @returns Query hook with due reminders list
 */
export const useDueReminders = (
  params?: DueRemindersParams
): UseQueryResult<Reminder[], Error> => {
  return useQuery({
    queryKey: ['reminders', 'due', params],
    queryFn: () => remindersService.getDueReminders(params),
    staleTime: 1 * 60 * 1000, // 1 minute
    refetchInterval: 5 * 60 * 1000, // Refetch every 5 minutes
  });
};

/**
 * Hook for fetching upcoming reminders (due within the next 7 days)
 * @param params - Optional query parameters for filtering
 * @returns Query hook with upcoming reminders list
 */
export const useUpcomingReminders = (
  params?: UpcomingRemindersParams
): UseQueryResult<Reminder[], Error> => {
  return useQuery({
    queryKey: ['reminders', 'upcoming', params],
    queryFn: () => remindersService.getUpcomingReminders(params),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

/**
 * Hook for fetching reminder statistics
 * @returns Query hook with reminder stats
 */
export const useReminderStats = (): UseQueryResult<ReminderStats, Error> => {
  return useQuery({
    queryKey: ['reminder-stats'],
    queryFn: () => remindersService.getStats(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};
