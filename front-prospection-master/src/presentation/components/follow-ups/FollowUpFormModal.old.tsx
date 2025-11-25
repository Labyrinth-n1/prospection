import { useEffect, useState } from 'react';
import { useForm, FieldError } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  createFollowUpSchema,
  updateFollowUpSchema,
} from '@/domain/validation/follow-up.schema';
import {
  useCreateFollowUp,
  useUpdateFollowUp,
  useFollowUp,
} from '@/presentation/hooks/use-follow-ups';
import { useClients } from '@/presentation/hooks/use-clients';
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
import { FollowUpActionType } from '@/domain/entities/follow-up.entity';

interface FollowUpFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: 'create' | 'edit';
  followUpId?: number;
  defaultClientId?: number;
  defaultVisitId?: number;
}

// Action type mapping to IDs (based on typical backend setup)
const ACTION_TYPE_MAP: Record<FollowUpActionType, number> = {
  call: 1,
  email: 2,
  visit: 3,
  meeting: 4,
  other: 5,
};

const ACTION_TYPE_LABELS: Record<FollowUpActionType, string> = {
  call: 'Appel',
  email: 'Email',
  visit: 'Visite',
  meeting: 'Réunion',
  other: 'Autre',
};

export function FollowUpFormModal({
  open,
  onOpenChange,
  mode,
  followUpId,
  defaultClientId,
  defaultVisitId,
}: FollowUpFormModalProps) {
  const createFollowUp = useCreateFollowUp();
  const updateFollowUp = useUpdateFollowUp();
  const { data: followUp, isLoading: isLoadingFollowUp } = useFollowUp(followUpId || 0);
  const { data: clientsData } = useClients({ per_page: 100 });

  const [selectedActionType, setSelectedActionType] = useState<FollowUpActionType>('call');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue,
    watch,
  } = useForm<any>({
    resolver: zodResolver(mode === 'create' ? createFollowUpSchema : updateFollowUpSchema),
    defaultValues:
      mode === 'create'
        ? {
            client_id: defaultClientId || 0,
            visit_id: defaultVisitId || null,
            action_type_id: ACTION_TYPE_MAP.call,
            notes: '',
            due_date: '',
          }
        : undefined,
  });

  const clientIdValue = watch('client_id');

  // Load follow-up data for edit mode
  useEffect(() => {
    if (open && mode === 'edit' && followUp) {
      reset({
        action_type_id: followUp.action_type_id,
        notes: followUp.notes,
        due_date: followUp.due_date || '',
        is_completed: followUp.is_completed,
      });
      setSelectedActionType(followUp.action_type);
    } else if (open && mode === 'create') {
      reset({
        client_id: defaultClientId || 0,
        visit_id: defaultVisitId || null,
        action_type_id: ACTION_TYPE_MAP.call,
        notes: '',
        due_date: '',
      });
      setSelectedActionType('call');
    }
  }, [open, mode, followUp, defaultClientId, defaultVisitId, reset]);

  const onSubmit = async (data: any) => {
    try {
      // Convert empty string to null for due_date
      const processedData = {
        ...data,
        due_date: data.due_date === '' ? null : data.due_date,
      };

      if (mode === 'create') {
        await createFollowUp.mutateAsync(processedData);
      } else if (followUpId) {
        await updateFollowUp.mutateAsync({
          id: followUpId,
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

  const handleActionTypeChange = (actionType: FollowUpActionType) => {
    setSelectedActionType(actionType);
    setValue('action_type_id', ACTION_TYPE_MAP[actionType]);
  };

  const getErrorMessage = (error: FieldError | undefined): string | undefined => {
    return error?.message;
  };

  if (mode === 'edit' && isLoadingFollowUp) {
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
            {mode === 'create' ? 'Créer une nouvelle action' : 'Modifier l\'action'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogBody className="space-y-4">
            {/* Client Selection (only for create mode) */}
            {mode === 'create' && (
              <div className="space-y-2">
                <Label htmlFor="client_id">
                  Client <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={clientIdValue?.toString()}
                  onValueChange={(value) => setValue('client_id', parseInt(value))}
                >
                  <SelectTrigger id="client_id" aria-invalid={!!errors.client_id}>
                    <SelectValue placeholder="Sélectionner un client" />
                  </SelectTrigger>
                  <SelectContent>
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
            )}

            {/* Action Type */}
            <div className="space-y-2">
              <Label htmlFor="action_type">
                Type d'action <span className="text-destructive">*</span>
              </Label>
              <Select value={selectedActionType} onValueChange={handleActionTypeChange}>
                <SelectTrigger id="action_type" aria-invalid={!!errors.action_type_id}>
                  <SelectValue placeholder="Sélectionner le type d'action" />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(ACTION_TYPE_LABELS) as FollowUpActionType[]).map((type) => (
                    <SelectItem key={type} value={type}>
                      {ACTION_TYPE_LABELS[type]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.action_type_id && (
                <p className="text-sm text-destructive">{getErrorMessage(errors.action_type_id as FieldError)}</p>
              )}
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes">
                Notes <span className="text-destructive">*</span>
              </Label>
              <textarea
                id="notes"
                {...register('notes')}
                placeholder="Décrivez l'action à effectuer ou effectuée..."
                className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs shadow-black/5 placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30 focus-visible:border-ring disabled:cursor-not-allowed disabled:opacity-50"
                aria-invalid={!!errors.notes}
              />
              {errors.notes && (
                <p className="text-sm text-destructive">{getErrorMessage(errors.notes as FieldError)}</p>
              )}
            </div>

            {/* Due Date */}
            <div className="space-y-2">
              <Label htmlFor="due_date">Date d'échéance (optionnel)</Label>
              <Input
                id="due_date"
                type="datetime-local"
                {...register('due_date')}
                aria-invalid={!!errors.due_date}
              />
              {errors.due_date && (
                <p className="text-sm text-destructive">{getErrorMessage(errors.due_date as FieldError)}</p>
              )}
              <p className="text-xs text-muted-foreground">
                Laissez vide pour une action déjà effectuée, ou définissez une date pour une action future
              </p>
            </div>

            {/* Completion Status (only for edit mode) */}
            {mode === 'edit' && (
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="is_completed"
                  {...register('is_completed')}
                  className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                />
                <Label htmlFor="is_completed" className="font-normal cursor-pointer">
                  Marquer comme terminée
                </Label>
              </div>
            )}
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
              {mode === 'create' ? 'Créer l\'action' : 'Enregistrer'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
