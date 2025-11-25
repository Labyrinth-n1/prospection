import { z } from 'zod'

/**
 * ISO DateTime String Schema
 * Validates ISO 8601 datetime format
 */
const isoDateTimeSchema = z
  .string()
  .refine(
    (val) => {
      if (!val) return true
      const date = new Date(val)
      return !isNaN(date.getTime())
    },
    { message: 'Invalid date and time format' }
  )

/**
 * Create Follow-up Schema
 * Validates data for creating a new follow-up action with polymorphic support
 */
export const createFollowUpSchema = z.object({
  followupable_type: z.enum(['Visit', 'Client', 'ClientContract'], {
    errorMap: () => ({ message: 'Type must be Visit, Client, or ClientContract' }),
  }),
  followupable_id: z
    .number('ID must be a number')
    .int('ID must be an integer')
    .positive('ID must be positive'),
  action_type_id: z
    .number('Action type ID must be a number')
    .int('Action type ID must be an integer')
    .positive('Action type ID must be positive'),
  notes: z
    .string()
    .min(1, 'Notes are required')
    .max(2000, 'Notes must not exceed 2000 characters')
    .trim(),
  next_action_type_id: z
    .number('Next action type ID must be a number')
    .int('Next action type ID must be an integer')
    .positive('Next action type ID must be positive')
    .optional()
    .nullable(),
  next_action_date: isoDateTimeSchema.optional().nullable().or(z.literal('')),
})

/**
 * Update Follow-up Schema
 * Validates data for updating an existing follow-up action
 * All fields are optional for partial updates
 */
export const updateFollowUpSchema = z.object({
  action_type_id: z
    .number('Action type ID must be a number')
    .int('Action type ID must be an integer')
    .positive('Action type ID must be positive')
    .optional(),
  notes: z
    .string()
    .min(1, 'Notes cannot be empty')
    .max(2000, 'Notes must not exceed 2000 characters')
    .trim()
    .optional(),
  next_action_type_id: z
    .number('Next action type ID must be a number')
    .int('Next action type ID must be an integer')
    .positive('Next action type ID must be positive')
    .optional()
    .nullable(),
  next_action_date: isoDateTimeSchema.optional().nullable().or(z.literal('')),
})

/**
 * Type exports for use with React Hook Form
 */
export type CreateFollowUpFormData = z.infer<typeof createFollowUpSchema>
export type UpdateFollowUpFormData = z.infer<typeof updateFollowUpSchema>
