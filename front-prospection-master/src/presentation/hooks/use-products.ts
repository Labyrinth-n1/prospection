import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productsService } from '@/infrastructure/api/services/products.service';
import {
  CreateClientProductRequest,
  UpdateClientProductRequest,
  ProductListParams,
} from '@/domain/types/product.types';
import { toast } from 'sonner';

/**
 * Hook to fetch all products from catalog
 */
export const useProducts = (params?: ProductListParams) => {
  return useQuery({
    queryKey: ['products', params],
    queryFn: () => productsService.getProducts(params),
  });
};

/**
 * Hook to fetch a single product
 */
export const useProduct = (id: number) => {
  return useQuery({
    queryKey: ['products', id],
    queryFn: () => productsService.getProduct(id),
    enabled: !!id,
  });
};

/**
 * Hook to fetch all products associated with a client
 */
export const useClientProducts = (clientId: number) => {
  return useQuery({
    queryKey: ['clients', clientId, 'products'],
    queryFn: () => productsService.getClientProducts(clientId),
    enabled: !!clientId,
  });
};

/**
 * Hook to fetch a single client product
 */
export const useClientProduct = (clientId: number, productId: number) => {
  return useQuery({
    queryKey: ['clients', clientId, 'products', productId],
    queryFn: () => productsService.getClientProduct(clientId, productId),
    enabled: !!clientId && !!productId,
  });
};

/**
 * Hook to create a client product association
 */
export const useCreateClientProduct = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ clientId, data }: { clientId: number; data: CreateClientProductRequest }) =>
      productsService.createClientProduct(clientId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['clients', variables.clientId, 'products'] });
      toast.success('Produit ajouté avec succès');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erreur lors de l\'ajout du produit');
    },
  });
};

/**
 * Hook to update a client product association
 */
export const useUpdateClientProduct = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      clientId,
      productId,
      data,
    }: {
      clientId: number;
      productId: number;
      data: UpdateClientProductRequest;
    }) => productsService.updateClientProduct(clientId, productId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['clients', variables.clientId, 'products'] });
      queryClient.invalidateQueries({
        queryKey: ['clients', variables.clientId, 'products', variables.productId],
      });
      toast.success('Produit mis à jour avec succès');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la mise à jour du produit');
    },
  });
};

/**
 * Hook to delete a client product association
 */
export const useDeleteClientProduct = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ clientId, productId }: { clientId: number; productId: number }) =>
      productsService.deleteClientProduct(clientId, productId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['clients', variables.clientId, 'products'] });
      toast.success('Produit supprimé avec succès');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la suppression du produit');
    },
  });
};
