import { z } from 'zod';

/**
 * Create Client Product Schema
 * Validation for adding a product to a client
 */
export const createClientProductSchema = z.object({
  product_id: z.number().int().positive('Le produit est requis'),
  ownership_status: z.enum(['owned_by_us', 'owned_by_competitor', 'opportunity'], {
    message: 'Le statut de propriété est requis',
  }),
  competitor_name: z.string().max(255).nullable().optional(),
  acquisition_date: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
}).refine(
  (data) => {
    // If ownership_status is owned_by_competitor, competitor_name is required
    if (data.ownership_status === 'owned_by_competitor') {
      return !!data.competitor_name && data.competitor_name.trim().length > 0;
    }
    return true;
  },
  {
    message: 'Le nom du concurrent est requis pour les produits concurrents',
    path: ['competitor_name'],
  }
);

/**
 * Update Client Product Schema
 * Validation for updating a client's product
 */
export const updateClientProductSchema = z.object({
  ownership_status: z.enum(['owned_by_us', 'owned_by_competitor', 'opportunity']).optional(),
  competitor_name: z.string().max(255).nullable().optional(),
  acquisition_date: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
}).refine(
  (data) => {
    // If ownership_status is owned_by_competitor, competitor_name is required
    if (data.ownership_status === 'owned_by_competitor') {
      return !!data.competitor_name && data.competitor_name.trim().length > 0;
    }
    return true;
  },
  {
    message: 'Le nom du concurrent est requis pour les produits concurrents',
    path: ['competitor_name'],
  }
);

export type CreateClientProductFormData = z.infer<typeof createClientProductSchema>;
export type UpdateClientProductFormData = z.infer<typeof updateClientProductSchema>;
