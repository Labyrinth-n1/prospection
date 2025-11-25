/**
 * Hooks Index
 * Central export for all custom hooks
 */

export { usePermissions } from './use-permissions';
export { useCan } from './use-can';
export { useAuth } from './use-auth';
export { useClients, useClient, useCreateClient, useUpdateClient, useDeleteClient, useConvertToActive, useClientStats } from './use-clients';
export { useVisits, useVisit, useCreateVisit, useUpdateVisit, useRescheduleVisit, useCancelVisit, useCloseVisit, useVisitStats } from './use-visits';
export { useFocalPoints, useFocalPoint, useCreateFocalPoint, useUpdateFocalPoint, useDeleteFocalPoint } from './use-focal-points';
export { useFollowUps, useFollowUp, useCreateFollowUp, useUpdateFollowUp, useDeleteFollowUp, useUpcomingActions, useFollowUpStats } from './use-follow-ups';
export { useReminders, useReminder, useCreateReminder, useUpdateReminder, useDeleteReminder, useMarkReminderDone, useReactivateReminder, useDueReminders, useUpcomingReminders, useReminderStats } from './use-reminders';
