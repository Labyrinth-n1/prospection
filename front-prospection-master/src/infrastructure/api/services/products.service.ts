import { apiClient } from '../client';
import {
  Product,
  ClientProduct,
} from '@/domain/entities/product.entity';
import {
  CreateClientProductRequest,
  UpdateClientProductRequest,
  ProductListParams,
} from '@/domain/types/product.types';

/**
 * Products Service
 * Handles all product-related API calls
 */
class ProductsService {
  /**
   * Get all products from catalog
   */
  async getProducts(params?: ProductListParams): Promise<Product[]> {
    const response = await apiClient.get<{ data: Product[] }>('/v1/products', { params });
    return response.data.data;
  }

  /**
   * Get a single product by ID
   */
  async getProduct(id: number): Promise<Product> {
    const response = await apiClient.get<{ data: Product }>(`/v1/products/${id}`);
    return response.data.data;
  }

  /**
   * Get all products associated with a client
   * Note: This endpoint may not exist yet in the API
   * Using mock data for now
   */
  async getClientProducts(clientId: number): Promise<ClientProduct[]> {
    try {
      const response = await apiClient.get<{ data: ClientProduct[] }>(
        `/v1/clients/${clientId}/products`
      );
      return response.data.data;
    } catch (error: any) {
      // If endpoint doesn't exist, return empty array
      if (error.response?.status === 404) {
        return [];
      }
      throw error;
    }
  }

  /**
   * Get a single client product
   */
  async getClientProduct(clientId: number, productId: number): Promise<ClientProduct> {
    const response = await apiClient.get<{ data: ClientProduct }>(
      `/v1/clients/${clientId}/products/${productId}`
    );
    return response.data.data;
  }

  /**
   * Associate a product with a client
   */
  async createClientProduct(
    clientId: number,
    data: CreateClientProductRequest
  ): Promise<ClientProduct> {
    const response = await apiClient.post<{ data: ClientProduct }>(
      `/v1/clients/${clientId}/products`,
      data
    );
    return response.data.data;
  }

  /**
   * Update a client's product association
   */
  async updateClientProduct(
    clientId: number,
    productId: number,
    data: UpdateClientProductRequest
  ): Promise<ClientProduct> {
    const response = await apiClient.put<{ data: ClientProduct }>(
      `/v1/clients/${clientId}/products/${productId}`,
      data
    );
    return response.data.data;
  }

  /**
   * Remove a product association from a client
   */
  async deleteClientProduct(clientId: number, productId: number): Promise<void> {
    await apiClient.delete(`/v1/clients/${clientId}/products/${productId}`);
  }
}

export const productsService = new ProductsService();
