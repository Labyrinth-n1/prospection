import { z } from 'zod'

/**
 * ISO DateTime String Schema
 * Validates ISO 8601 datetime format
 */
const isoDateTimeSchema = z
  .string()
  .min(1, 'Date and time is required')
  .refine(
    (val) => {
      const date = new Date(val)
      return !isNaN(date.getTime())
    },
    { message: 'Invalid date and time format' }
  )

/**
 * Create Reminder Schema
 * Validates data for creating a new reminder
 */
export const createReminderSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(255, 'Title must not exceed 255 characters')
    .trim(),
  description: z
    .string()
    .max(2000, 'Description must not exceed 2000 characters')
    .trim()
    .optional()
    .nullable()
    .or(z.literal('')),
  remind_at: isoDateTimeSchema,
  client_id: z
    .number('Client ID must be a number')
    .int('Client ID must be an integer')
    .positive('Client ID must be positive')
    .optional()
    .nullable(),
  visit_id: z
    .number('Visit ID must be a number')
    .int('Visit ID must be an integer')
    .positive('Visit ID must be positive')
    .optional()
    .nullable(),
})

/**
 * Update Reminder Schema
 * Validates data for updating an existing reminder
 * All fields are optional for partial updates
 */
export const updateReminderSchema = z.object({
  title: z
    .string()
    .min(1, 'Title cannot be empty')
    .max(255, 'Title must not exceed 255 characters')
    .trim()
    .optional(),
  description: z
    .string()
    .max(2000, 'Description must not exceed 2000 characters')
    .trim()
    .optional()
    .nullable()
    .or(z.literal('')),
  remind_at: isoDateTimeSchema.optional(),
  client_id: z
    .number('Client ID must be a number')
    .int('Client ID must be an integer')
    .positive('Client ID must be positive')
    .optional()
    .nullable(),
  visit_id: z
    .number('Visit ID must be a number')
    .int('Visit ID must be an integer')
    .positive('Visit ID must be positive')
    .optional()
    .nullable(),
})

/**
 * Reactivate Reminder Schema
 * Validates data for reactivating a completed reminder
 */
export const reactivateReminderSchema = z.object({
  remind_at: isoDateTimeSchema,
})

/**
 * Type exports for use with React Hook Form
 */
export type CreateReminderFormData = z.infer<typeof createReminderSchema>
export type UpdateReminderFormData = z.infer<typeof updateReminderSchema>
export type ReactivateReminderFormData = z.infer<typeof reactivateReminderSchema>
