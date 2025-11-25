/**
 * User Validation Schemas
 * Zod schemas for user form validation
 */

import { z } from 'zod';

/**
 * Create User Schema
 * Validation for creating a new user
 */
export const createUserSchema = z
  .object({
    name: z
      .string()
      .min(1, 'Le nom est requis')
      .max(255, 'Le nom ne peut pas dépasser 255 caractères'),
    email: z.string().email('Email invalide').max(255, 'L\'email ne peut pas dépasser 255 caractères'),
    password: z
      .string()
      .min(8, 'Le mot de passe doit contenir au moins 8 caractères')
      .optional()
      .or(z.literal('')),
    password_confirmation: z.string().optional().or(z.literal('')),
    manager_id: z.number().nullable().optional(),
    is_active: z.boolean().default(true),
    roles: z
      .array(z.string())
      .min(1, 'Au moins un rôle est requis')
      .refine((roles) => roles.length > 0, {
        message: 'Au moins un rôle doit être sélectionné',
      }),
  })
  .refine(
    (data) => {
      // If password is provided, password_confirmation must match
      if (data.password && data.password.length > 0) {
        return data.password === data.password_confirmation;
      }
      return true;
    },
    {
      message: 'Les mots de passe ne correspondent pas',
      path: ['password_confirmation'],
    }
  );

/**
 * Update User Schema
 * Validation for updating an existing user
 */
export const updateUserSchema = z
  .object({
    name: z
      .string()
      .min(1, 'Le nom est requis')
      .max(255, 'Le nom ne peut pas dépasser 255 caractères')
      .optional(),
    email: z
      .string()
      .email('Email invalide')
      .max(255, 'L\'email ne peut pas dépasser 255 caractères')
      .optional(),
    password: z
      .string()
      .min(8, 'Le mot de passe doit contenir au moins 8 caractères')
      .optional()
      .or(z.literal('')),
    password_confirmation: z.string().optional().or(z.literal('')),
    manager_id: z.number().nullable().optional(),
    is_active: z.boolean().optional(),
    roles: z
      .array(z.string())
      .min(1, 'Au moins un rôle est requis')
      .optional()
      .refine(
        (roles) => {
          if (roles && roles.length > 0) {
            return true;
          }
          return roles === undefined;
        },
        {
          message: 'Au moins un rôle doit être sélectionné',
        }
      ),
  })
  .refine(
    (data) => {
      // If password is provided, password_confirmation must match
      if (data.password && data.password.length > 0) {
        return data.password === data.password_confirmation;
      }
      return true;
    },
    {
      message: 'Les mots de passe ne correspondent pas',
      path: ['password_confirmation'],
    }
  );

/**
 * Assign Roles Schema
 * Validation for assigning roles to a user
 */
export const assignRolesSchema = z.object({
  roles: z
    .array(z.string())
    .min(1, 'Au moins un rôle est requis')
    .refine((roles) => roles.length > 0, {
      message: 'Au moins un rôle doit être sélectionné',
    }),
});

/**
 * User Search Schema
 * Validation for user search parameters
 */
export const userSearchSchema = z.object({
  search: z.string().optional(),
  role: z.string().optional(),
  status: z.enum(['active', 'inactive']).optional(),
  manager_id: z.number().optional(),
  sort_by: z.enum(['name', 'email', 'created_at', 'last_login_at']).optional(),
  sort_order: z.enum(['asc', 'desc']).optional(),
  page: z.number().min(1).optional(),
  per_page: z.number().min(1).max(100).optional(),
});

// Type exports
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type AssignRolesInput = z.infer<typeof assignRolesSchema>;
export type UserSearchInput = z.infer<typeof userSearchSchema>;
