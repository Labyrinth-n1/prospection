/**
 * ReminderFormModal Component
 * Modal form for creating and editing reminders
 */

import { useEffect } from 'react';
import { useForm, FieldError } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  createReminderSchema,
  updateReminderSchema,
} from '@/domain/validation/reminder.schema';
import {
  useCreateReminder,
  useUpdateReminder,
  useReminder,
} from '@/presentation/hooks/use-reminders';
import { useClients } from '@/presentation/hooks/use-clients';
import { useVisits } from '@/presentation/hooks/use-visits';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogBody,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Loader2 } from 'lucide-react';

interface ReminderFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: 'create' | 'edit';
  reminderId?: number;
  defaultClientId?: number;
  defaultVisitId?: number;
}

export function ReminderFormModal({
  open,
  onOpenChange,
  mode,
  reminderId,
  defaultClientId,
  defaultVisitId,
}: ReminderFormModalProps) {
  const createReminder = useCreateReminder();
  const updateReminder = useUpdateReminder();
  const { data: reminder, isLoading: isLoadingReminder } = useReminder(reminderId || 0);
  const { data: clientsData } = useClients({ per_page: 100 });
  const { data: visitsData } = useVisits({ per_page: 100, status: 'PLANNED' });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue,
    watch,
  } = useForm<any>({
    resolver: zodResolver(mode === 'create' ? createReminderSchema : updateReminderSchema),
    defaultValues:
      mode === 'create'
        ? {
            title: '',
            description: '',
            remind_at: '',
            client_id: defaultClientId || null,
            visit_id: defaultVisitId || null,
          }
        : undefined,
  });

  const clientIdValue = watch('client_id');
  const visitIdValue = watch('visit_id');

  // Load reminder data for edit mode
  useEffect(() => {
    if (open && mode === 'edit' && reminder) {
      // Convert ISO datetime to datetime-local format
      const remindAtLocal = reminder.remind_at
        ? new Date(reminder.remind_at).toISOString().slice(0, 16)
        : '';

      reset({
        title: reminder.title,
        description: reminder.description || '',
        remind_at: remindAtLocal,
        client_id: reminder.client_id,
        visit_id: reminder.visit_id,
      });
    } else if (open && mode === 'create') {
      reset({
        title: '',
        description: '',
        remind_at: '',
        client_id: defaultClientId || null,
        visit_id: defaultVisitId || null,
      });
    }
  }, [open, mode, reminder, defaultClientId, defaultVisitId, reset]);

  const onSubmit = async (data: any) => {
    try {
      // Convert datetime-local to ISO format
      const processedData = {
        ...data,
        remind_at: data.remind_at ? new Date(data.remind_at).toISOString() : '',
        description: data.description === '' ? null : data.description,
        client_id: data.client_id === '' || data.client_id === 'null' ? null : parseInt(data.client_id),
        visit_id: data.visit_id === '' || data.visit_id === 'null' ? null : parseInt(data.visit_id),
      };

      if (mode === 'create') {
        await createReminder.mutateAsync(processedData);
      } else if (reminderId) {
        await updateReminder.mutateAsync({
          id: reminderId,
          data: processedData,
        });
      }
      onOpenChange(false);
      reset();
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  const handleCancel = () => {
    onOpenChange(false);
    reset();
  };

  const getErrorMessage = (error: FieldError | undefined): string | undefined => {
    return error?.message;
  };

  if (mode === 'edit' && isLoadingReminder) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent>
          <div className="flex items-center justify-center p-12">
            <Loader2 className="size-8 animate-spin text-muted-foreground" />
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {mode === 'create' ? 'Créer un nouveau rappel' : 'Modifier le rappel'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogBody className="space-y-4">
            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title">
                Titre <span className="text-destructive">*</span>
              </Label>
              <Input
                id="title"
                {...register('title')}
                placeholder="Ex: Appeler le client pour suivi"
                aria-invalid={!!errors.title}
              />
              {errors.title && (
                <p className="text-sm text-destructive">{getErrorMessage(errors.title as FieldError)}</p>
              )}
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Description (optionnel)</Label>
              <textarea
                id="description"
                {...register('description')}
                placeholder="Ajoutez des détails supplémentaires..."
                className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs shadow-black/5 placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30 focus-visible:border-ring disabled:cursor-not-allowed disabled:opacity-50"
                aria-invalid={!!errors.description}
              />
              {errors.description && (
                <p className="text-sm text-destructive">{getErrorMessage(errors.description as FieldError)}</p>
              )}
            </div>

            {/* Remind At */}
            <div className="space-y-2">
              <Label htmlFor="remind_at">
                Date et heure du rappel <span className="text-destructive">*</span>
              </Label>
              <Input
                id="remind_at"
                type="datetime-local"
                {...register('remind_at')}
                aria-invalid={!!errors.remind_at}
              />
              {errors.remind_at && (
                <p className="text-sm text-destructive">{getErrorMessage(errors.remind_at as FieldError)}</p>
              )}
            </div>

            {/* Client Selection (optional) */}
            <div className="space-y-2">
              <Label htmlFor="client_id">Lier à un client (optionnel)</Label>
              <Select
                value={clientIdValue?.toString() || 'null'}
                onValueChange={(value) => setValue('client_id', value === 'null' ? null : parseInt(value))}
              >
                <SelectTrigger id="client_id" aria-invalid={!!errors.client_id}>
                  <SelectValue placeholder="Aucun client" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="null">Aucun client</SelectItem>
                  {clientsData?.data.map((client) => (
                    <SelectItem key={client.id} value={client.id.toString()}>
                      {client.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.client_id && (
                <p className="text-sm text-destructive">{getErrorMessage(errors.client_id as FieldError)}</p>
              )}
            </div>

            {/* Visit Selection (optional) */}
            <div className="space-y-2">
              <Label htmlFor="visit_id">Lier à une visite (optionnel)</Label>
              <Select
                value={visitIdValue?.toString() || 'null'}
                onValueChange={(value) => setValue('visit_id', value === 'null' ? null : parseInt(value))}
              >
                <SelectTrigger id="visit_id" aria-invalid={!!errors.visit_id}>
                  <SelectValue placeholder="Aucune visite" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="null">Aucune visite</SelectItem>
                  {visitsData?.data.map((visit) => (
                    <SelectItem key={visit.id} value={visit.id.toString()}>
                      Visite #{visit.id} - {visit.reason}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.visit_id && (
                <p className="text-sm text-destructive">{getErrorMessage(errors.visit_id as FieldError)}</p>
              )}
              <p className="text-xs text-muted-foreground">
                Vous pouvez lier ce rappel à un client, une visite, ou le laisser personnel
              </p>
            </div>
          </DialogBody>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={isSubmitting}
            >
              Annuler
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="size-4 animate-spin" />}
              {mode === 'create' ? 'Créer le rappel' : 'Enregistrer'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
