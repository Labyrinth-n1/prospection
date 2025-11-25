/**
 * React Query hooks for visit reports
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { reportsService } from '@/infrastructure/api/services/reports.service';
import {
  CreateVisitReportRequest,
  UpdateVisitReportRequest,
} from '@/domain/types/visit.types';
import { toast } from 'sonner';

/**
 * Hook to fetch a report by ID
 */
export const useReport = (id: number) => {
  return useQuery({
    queryKey: ['reports', id],
    queryFn: () => reportsService.getReport(id),
    enabled: !!id,
  });
};

/**
 * Hook to fetch a report by visit ID
 */
export const useReportByVisitId = (visitId: number) => {
  return useQuery({
    queryKey: ['reports', 'visit', visitId],
    queryFn: () => reportsService.getReportByVisitId(visitId),
    enabled: !!visitId,
  });
};

/**
 * Hook to fetch reports by client ID
 */
export const useReportsByClientId = (clientId: number) => {
  return useQuery({
    queryKey: ['reports', 'client', clientId],
    queryFn: () => reportsService.getReportsByClientId(clientId),
    enabled: !!clientId,
    retry: false, // Don't retry on permission errors
    meta: {
      errorMessage: null, // Suppress error toasts for this query
    },
  });
};

/**
 * Hook to create a new report
 */
export const useCreateReport = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ visitId, data }: { visitId: number; data: CreateVisitReportRequest }) =>
      reportsService.createReport(visitId, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      queryClient.invalidateQueries({ queryKey: ['visits', data.visit_id] });
      toast.success('Rapport créé avec succès');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Erreur lors de la création du rapport';
      toast.error(message);
    },
  });
};

/**
 * Hook to update a report
 */
export const useUpdateReport = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateVisitReportRequest }) =>
      reportsService.updateReport(id, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['reports', data.id] });
      queryClient.invalidateQueries({ queryKey: ['reports', 'visit', data.visit_id] });
      queryClient.invalidateQueries({ queryKey: ['visits', data.visit_id] });
      toast.success('Rapport mis à jour avec succès');
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message || 'Erreur lors de la mise à jour du rapport';
      toast.error(message);
    },
  });
};

/**
 * Hook to delete a report
 */
export const useDeleteReport = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => reportsService.deleteReport(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      queryClient.invalidateQueries({ queryKey: ['visits'] });
      toast.success('Rapport supprimé avec succès');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Erreur lors de la suppression du rapport';
      toast.error(message);
    },
  });
};
