import { z } from 'zod'

/**
 * Visit Status Enum Schema
 */
const visitStatusSchema = z.enum(['PLANNED', 'CANCELLED', 'CLOSED'] as const, 'Visit status must be PLANNED, CANCELLED, or CLOSED')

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
 * Create Visit Schema
 * Validates data for creating a new visit
 */
export const createVisitSchema = z.object({
  client_id: z
    .number('Client ID must be a number')
    .int('Client ID must be an integer')
    .positive('Client ID must be positive'),
  focal_point_id: z
    .number('Focal point ID must be a number')
    .int('Focal point ID must be an integer')
    .positive('Focal point ID must be positive')
    .optional()
    .nullable(),
  scheduled_at: isoDateTimeSchema,
  reason: z
    .string()
    .max(500, 'Reason must not exceed 500 characters')
    .trim()
    .optional()
    .nullable()
    .or(z.literal('')),
  status: visitStatusSchema.optional().default('PLANNED'),
  lead_user_id: z
    .number('Lead user ID must be a number')
    .int('Lead user ID must be an integer')
    .positive('Lead user ID must be positive')
    .optional()
    .nullable(),
  assigned_users: z
    .array(
      z
        .number('User ID must be a number')
        .int('User ID must be an integer')
        .positive('User ID must be positive')
    )
    .optional()
    .default([]),
})

/**
 * Update Visit Schema
 * Validates data for updating an existing visit
 * All fields are optional for partial updates
 */
export const updateVisitSchema = z.object({
  client_id: z
    .number('Client ID must be a number')
    .int('Client ID must be an integer')
    .positive('Client ID must be positive')
    .optional(),
  focal_point_id: z
    .number('Focal point ID must be a number')
    .int('Focal point ID must be an integer')
    .positive('Focal point ID must be positive')
    .optional()
    .nullable(),
  scheduled_at: isoDateTimeSchema.optional(),
  reason: z
    .string()
    .max(500, 'Reason must not exceed 500 characters')
    .trim()
    .optional()
    .nullable()
    .or(z.literal('')),
  status: visitStatusSchema.optional(),
  lead_user_id: z
    .number('Lead user ID must be a number')
    .int('Lead user ID must be an integer')
    .positive('Lead user ID must be positive')
    .optional()
    .nullable(),
  assigned_users: z
    .array(
      z
        .number('User ID must be a number')
        .int('User ID must be an integer')
        .positive('User ID must be positive')
    )
    .optional(),
})

/**
 * Reschedule Visit Schema
 * Validates data for rescheduling a visit
 */
export const rescheduleVisitSchema = z.object({
  scheduled_at: isoDateTimeSchema,
  comment: z
    .string()
    .max(500, 'Comment must not exceed 500 characters')
    .trim()
    .optional()
    .nullable()
    .or(z.literal('')),
})

/**
 * Cancel Visit Schema
 * Validates data for cancelling a visit
 */
export const cancelVisitSchema = z.object({
  cancellation_reason: z
    .string()
    .min(1, 'Cancellation reason is required')
    .max(500, 'Cancellation reason must not exceed 500 characters')
    .trim(),
})

/**
 * Close Visit Schema
 * Validates data for closing a visit with report
 */
export const closeVisitSchema = z.object({
  report: z.object({
    content: z
      .string()
      .min(1, 'Le contenu du rapport est requis')
      .max(10000, 'Le contenu ne doit pas dépasser 10000 caractères')
      .trim(),
    outcome: z
      .enum(['POSITIVE', 'NEGATIVE', 'NEUTRAL'], {
        message: 'Veuillez sélectionner un résultat valide',
      }),
  }),
  next_actions: z
    .array(
      z.object({
        action_type_id: z
          .number('Action type ID must be a number')
          .int('Action type ID must be an integer')
          .positive('Action type ID must be positive'),
        notes: z
          .string()
          .max(2000, 'Notes must not exceed 2000 characters')
          .trim()
          .optional()
          .or(z.literal('')),
        due_date: z
          .string()
          .refine(
            (val) => {
              if (!val) return true
              const date = new Date(val)
              return !isNaN(date.getTime())
            },
            { message: 'Invalid date format' }
          )
          .optional()
          .or(z.literal('')),
      })
    )
    .optional()
    .default([]),
})

/**
 * Type exports for use with React Hook Form
 */
export type CreateVisitFormData = z.infer<typeof createVisitSchema>
export type UpdateVisitFormData = z.infer<typeof updateVisitSchema>
export type RescheduleVisitFormData = z.infer<typeof rescheduleVisitSchema>
export type CancelVisitFormData = z.infer<typeof cancelVisitSchema>
export type CloseVisitFormData = z.infer<typeof closeVisitSchema>
