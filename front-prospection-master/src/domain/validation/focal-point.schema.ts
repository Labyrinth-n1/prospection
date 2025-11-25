import { z } from 'zod'

/**
 * Focal Point Type Enum Schema
 */
const focalPointTypeSchema = z.enum(['SITE', 'CONTACT', 'MIXED'] as const, 'Focal point type must be SITE, CONTACT, or MIXED')

/**
 * Create Focal Point Schema
 * Validates data for creating a new focal point
 */
export const createFocalPointSchema = z.object({
  name: z
    .string()
    .min(1, 'Focal point name is required')
    .max(255, 'Focal point name must not exceed 255 characters')
    .trim(),
  type: focalPointTypeSchema,
  contact_name: z
    .string()
    .max(255, 'Contact name must not exceed 255 characters')
    .trim()
    .optional()
    .nullable()
    .or(z.literal('')),
  role: z
    .string()
    .max(100, 'Role must not exceed 100 characters')
    .trim()
    .optional()
    .nullable()
    .or(z.literal('')),
  email: z
    .string()
    .email('Invalid email format')
    .max(255, 'Email must not exceed 255 characters')
    .trim()
    .optional()
    .nullable()
    .or(z.literal('')),
  phone: z
    .string()
    .max(50, 'Phone number must not exceed 50 characters')
    .regex(/^[+\d\s()-]*$/, 'Phone number can only contain digits, spaces, +, -, (, )')
    .trim()
    .optional()
    .nullable()
    .or(z.literal('')),
  address: z
    .string()
    .max(500, 'Address must not exceed 500 characters')
    .trim()
    .optional()
    .nullable()
    .or(z.literal('')),
  postal_code: z
    .string()
    .max(20, 'Postal code must not exceed 20 characters')
    .trim()
    .optional()
    .nullable()
    .or(z.literal('')),
  city: z
    .string()
    .max(100, 'City must not exceed 100 characters')
    .trim()
    .optional()
    .nullable()
    .or(z.literal('')),
  country: z
    .string()
    .max(100, 'Country must not exceed 100 characters')
    .trim()
    .optional()
    .nullable()
    .or(z.literal('')),
  notes: z
    .string()
    .max(2000, 'Notes must not exceed 2000 characters')
    .trim()
    .optional()
    .nullable()
    .or(z.literal('')),
})

/**
 * Update Focal Point Schema
 * Validates data for updating an existing focal point
 * All fields are optional for partial updates
 */
export const updateFocalPointSchema = z.object({
  name: z
    .string()
    .min(1, 'Focal point name cannot be empty')
    .max(255, 'Focal point name must not exceed 255 characters')
    .trim()
    .optional(),
  type: focalPointTypeSchema.optional(),
  contact_name: z
    .string()
    .max(255, 'Contact name must not exceed 255 characters')
    .trim()
    .optional()
    .nullable()
    .or(z.literal('')),
  role: z
    .string()
    .max(100, 'Role must not exceed 100 characters')
    .trim()
    .optional()
    .nullable()
    .or(z.literal('')),
  email: z
    .string()
    .email('Invalid email format')
    .max(255, 'Email must not exceed 255 characters')
    .trim()
    .optional()
    .nullable()
    .or(z.literal('')),
  phone: z
    .string()
    .max(50, 'Phone number must not exceed 50 characters')
    .regex(/^[+\d\s()-]*$/, 'Phone number can only contain digits, spaces, +, -, (, )')
    .trim()
    .optional()
    .nullable()
    .or(z.literal('')),
  address: z
    .string()
    .max(500, 'Address must not exceed 500 characters')
    .trim()
    .optional()
    .nullable()
    .or(z.literal('')),
  postal_code: z
    .string()
    .max(20, 'Postal code must not exceed 20 characters')
    .trim()
    .optional()
    .nullable()
    .or(z.literal('')),
  city: z
    .string()
    .max(100, 'City must not exceed 100 characters')
    .trim()
    .optional()
    .nullable()
    .or(z.literal('')),
  country: z
    .string()
    .max(100, 'Country must not exceed 100 characters')
    .trim()
    .optional()
    .nullable()
    .or(z.literal('')),
  notes: z
    .string()
    .max(2000, 'Notes must not exceed 2000 characters')
    .trim()
    .optional()
    .nullable()
    .or(z.literal('')),
})

/**
 * Type exports for use with React Hook Form
 */
export type CreateFocalPointFormData = z.infer<typeof createFocalPointSchema>
export type UpdateFocalPointFormData = z.infer<typeof updateFocalPointSchema>
