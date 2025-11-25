/**
 * User Management Hooks
 * React Query hooks for user operations
 */

import {
  useQuery,
  useMutation,
  useQueryClient,
  UseQueryResult,
  UseMutationResult,
} from '@tanstack/react-query';
import { usersService } from '@/infrastructure/api/services/users.service';
import type {
  UserResource,
  UserListResource,
  StoreUserRequest,
  UpdateUserRequest,
  UserListParams,
  GlobalUserStats,
} from '@/domain/types/user.types';
import type { PaginatedResponse } from '@/domain/types/common.types';
import { toast } from 'sonner';

/**
 * Hook for fetching paginated list of users
 * @param params - Query parameters for filtering and pagination
 * @returns Query hook with user list data
 */
export const useUsers = (
  params?: UserListParams
): UseQueryResult<PaginatedResponse<UserResource>, Error> => {
  return useQuery({
    queryKey: ['users', params],
    queryFn: () => usersService.getUsers(params),
  });
};

/**
 * Hook for fetching a single user by ID
 * @param id - User ID
 * @param params - Optional include parameters
 * @returns Query hook with user data
 */
export const useUser = (
  id: number,
  params?: { include?: string }
): UseQueryResult<UserResource, Error> => {
  return useQuery({
    queryKey: ['users', id, params],
    queryFn: () => usersService.getUser(id, params),
    enabled: !!id,
  });
};

/**
 * Hook for creating a new user
 * @returns Mutation hook for user creation
 */
export const useCreateUser = (): UseMutationResult<UserResource, Error, StoreUserRequest> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: StoreUserRequest) => usersService.createUser(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('Utilisateur créé avec succès');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Erreur lors de la création de l\'utilisateur');
    },
  });
};

/**
 * Hook for updating an existing user
 * @returns Mutation hook for user update
 */
export const useUpdateUser = (): UseMutationResult<
  UserResource,
  Error,
  { id: number; data: UpdateUserRequest }
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateUserRequest }) =>
      usersService.updateUser(id, data),
    onSuccess: (updatedUser: UserResource, variables: { id: number; data: UpdateUserRequest }) => {
      queryClient.setQueryData(['users', variables.id], updatedUser);
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('Utilisateur mis à jour avec succès');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Erreur lors de la mise à jour de l\'utilisateur');
    },
  });
};

/**
 * Hook for deleting a user
 * @returns Mutation hook for user deletion
 */
export const useDeleteUser = (): UseMutationResult<void, Error, number> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => usersService.deleteUser(id),
    onSuccess: (_: void, id: number) => {
      queryClient.removeQueries({ queryKey: ['users', id] });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('Utilisateur supprimé avec succès');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Erreur lors de la suppression de l\'utilisateur');
    },
  });
};

/**
 * Hook for getting user roles
 * @param id - User ID
 * @returns Query hook with user roles
 */
export const useUserRoles = (id: number): UseQueryResult<any, Error> => {
  return useQuery({
    queryKey: ['users', id, 'roles'],
    queryFn: () => usersService.getUserRoles(id),
    enabled: !!id,
  });
};

/**
 * Hook for assigning roles to a user
 * @returns Mutation hook for role assignment
 */
export const useAssignRoles = (): UseMutationResult<
  any,
  Error,
  { id: number; roles: string[] }
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, roles }: { id: number; roles: string[] }) =>
      usersService.assignRoles(id, roles),
    onSuccess: (_: any, variables: { id: number; roles: string[] }) => {
      queryClient.invalidateQueries({ queryKey: ['users', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['users', variables.id, 'roles'] });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('Rôles assignés avec succès');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Erreur lors de l\'assignation des rôles');
    },
  });
};

/**
 * Hook for removing roles from a user
 * @returns Mutation hook for role removal
 */
export const useRemoveRoles = (): UseMutationResult<
  void,
  Error,
  { id: number; roles: string[] }
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, roles }: { id: number; roles: string[] }) =>
      usersService.removeRoles(id, roles),
    onSuccess: (_: void, variables: { id: number; roles: string[] }) => {
      queryClient.invalidateQueries({ queryKey: ['users', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['users', variables.id, 'roles'] });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('Rôles retirés avec succès');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Erreur lors du retrait des rôles');
    },
  });
};

/**
 * Hook for getting user subordinates
 * @param id - User ID
 * @returns Query hook with subordinates list
 */
export const useUserSubordinates = (id: number): UseQueryResult<UserListResource[], Error> => {
  return useQuery({
    queryKey: ['users', id, 'subordinates'],
    queryFn: () => usersService.getUserSubordinates(id),
    enabled: !!id,
  });
};

/**
 * Hook for getting user team
 * @returns Query hook with team members list
 */
export const useUserTeam = (): UseQueryResult<UserListResource[], Error> => {
  return useQuery({
    queryKey: ['users', 'team'],
    queryFn: () => usersService.getUserTeam(),
  });
};

/**
 * Hook for toggling user active status
 * @returns Mutation hook for toggling active status
 */
export const useToggleUserActive = (): UseMutationResult<any, Error, number> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => usersService.toggleUserActive(id),
    onSuccess: (_: any, id: number) => {
      queryClient.invalidateQueries({ queryKey: ['users', id] });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('Statut de l\'utilisateur modifié');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Erreur lors du changement de statut');
    },
  });
};

/**
 * Hook for resetting user password
 * @returns Mutation hook for password reset
 */
export const useResetUserPassword = (): UseMutationResult<any, Error, number> => {
  return useMutation({
    mutationFn: (id: number) => usersService.resetUserPassword(id),
    onSuccess: () => {
      toast.success('Mot de passe réinitialisé. Un email a été envoyé à l\'utilisateur.');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Erreur lors de la réinitialisation du mot de passe');
    },
  });
};

/**
 * Hook for getting assignable users
 * @returns Query hook with assignable users list
 */
export const useAssignableUsers = (): UseQueryResult<UserListResource[], Error> => {
  return useQuery({
    queryKey: ['users', 'assignable'],
    queryFn: () => usersService.getAssignableUsers(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

/**
 * Hook for getting simple users list
 * @returns Query hook with users list
 */
export const useUsersList = (): UseQueryResult<UserListResource[], Error> => {
  return useQuery({
    queryKey: ['users', 'list'],
    queryFn: () => usersService.getUsersList(),
    staleTime: 5 * 60 * 1000,
  });
};

/**
 * Hook for getting managers list
 * @returns Query hook with managers list
 */
export const useManagersList = (): UseQueryResult<UserListResource[], Error> => {
  return useQuery({
    queryKey: ['users', 'managers', 'list'],
    queryFn: () => usersService.getManagersList(),
    staleTime: 5 * 60 * 1000,
  });
};

/**
 * Hook for getting user statistics
 * @returns Query hook with user stats
 */
export const useUserStats = (): UseQueryResult<GlobalUserStats, Error> => {
  return useQuery({
    queryKey: ['users', 'stats'],
    queryFn: () => usersService.getUserStats(),
    staleTime: 5 * 60 * 1000,
  });
};

/**
 * Hook for getting permissions list
 * @returns Query hook with permissions list
 */
export const usePermissionsList = (): UseQueryResult<any[], Error> => {
  return useQuery({
    queryKey: ['permissions', 'list'],
    queryFn: () => usersService.getPermissionsList(),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
};

/**
 * Hook for getting roles list
 * @returns Query hook with roles list
 */
export const useRolesList = (): UseQueryResult<any[], Error> => {
  return useQuery({
    queryKey: ['roles', 'list'],
    queryFn: () => usersService.getRolesList(),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
};

/**
 * Hook for bulk activating users
 * @returns Mutation hook for bulk activation
 */
export const useBulkActivateUsers = (): UseMutationResult<any, Error, number[]> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userIds: number[]) => usersService.bulkActivateUsers(userIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('Utilisateurs activés avec succès');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Erreur lors de l\'activation des utilisateurs');
    },
  });
};

/**
 * Hook for bulk deactivating users
 * @returns Mutation hook for bulk deactivation
 */
export const useBulkDeactivateUsers = (): UseMutationResult<any, Error, number[]> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userIds: number[]) => usersService.bulkDeactivateUsers(userIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('Utilisateurs désactivés avec succès');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Erreur lors de la désactivation des utilisateurs');
    },
  });
};

/**
 * Hook for bulk assigning roles
 * @returns Mutation hook for bulk role assignment
 */
export const useBulkAssignRoles = (): UseMutationResult<
  any,
  Error,
  { userIds: number[]; roles: string[] }
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userIds, roles }: { userIds: number[]; roles: string[] }) =>
      usersService.bulkAssignRoles(userIds, roles),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('Rôles assignés avec succès');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Erreur lors de l\'assignation des rôles');
    },
  });
};

/**
 * Hook for exporting users to CSV
 * @returns Mutation hook for user export
 */
export const useExportUsers = (): UseMutationResult<Blob, Error, UserListParams | undefined> => {
  return useMutation({
    mutationFn: (params?: UserListParams) => usersService.exportUsers(params),
    onSuccess: (blob: Blob) => {
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `users-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success('Export réussi');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Erreur lors de l\'export');
    },
  });
};
