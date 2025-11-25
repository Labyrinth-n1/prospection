import { z } from 'zod'

/**
 * Client Type Enum Schema
 */
const clientTypeSchema = z.enum(['INDIVIDUAL', 'COMPANY'], {
  message: 'Client type must be either INDIVIDUAL or COMPANY'
})

/**
 * Client Status Enum Schema
 */
const clientStatusSchema = z.enum(['PROSPECT', 'ACTIVE', 'INACTIVE', 'LOST'], {
  message: 'Client status must be PROSPECT, ACTIVE, INACTIVE, or LOST'
})

/**
 * Create Client Schema
 * Validates data for creating a new client
 */
export const createClientSchema = z.object({
  name: z
    .string()
    .min(1, 'Client name is required')
    .max(255, 'Client name must not exceed 255 characters')
    .trim(),
  type: clientTypeSchema,
  status: clientStatusSchema,
  contact_name: z
    .string()
    .max(255, 'Contact name must not exceed 255 characters')
    .trim()
    .optional()
    .nullable(),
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
 * Update Client Schema
 * Validates data for updating an existing client
 * All fields are optional for partial updates
 */
export const updateClientSchema = z.object({
  name: z
    .string()
    .min(1, 'Client name cannot be empty')
    .max(255, 'Client name must not exceed 255 characters')
    .trim()
    .optional(),
  type: clientTypeSchema.optional(),
  status: clientStatusSchema.optional(),
  contact_name: z
    .string()
    .max(255, 'Contact name must not exceed 255 characters')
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
export type CreateClientFormData = z.infer<typeof createClientSchema>
export type UpdateClientFormData = z.infer<typeof updateClientSchema>
