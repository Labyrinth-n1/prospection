import { useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { closeVisitSchema, CloseVisitFormData } from '@/domain/validation/visit.schema';
import { useCloseVisit } from '@/presentation/hooks/use-visits';
import { useActionTypeOptions } from '@/presentation/hooks/use-select-options';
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
import { Loader2, CheckCircle, Plus, Trash2 } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface CloseVisitModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  visitId: number;
  existingReport?: {
    content?: string;
    outcome?: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
  } | null;
}

export function CloseVisitModal({ open, onOpenChange, visitId, existingReport }: CloseVisitModalProps) {
  const closeVisit = useCloseVisit();
  const { data: actionTypeOptions } = useActionTypeOptions();

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
    reset,
    setValue,
    watch,
  } = useForm<CloseVisitFormData>({
    resolver: zodResolver(closeVisitSchema) as any,
    defaultValues: {
      report: {
        content: '',
        outcome: 'NEUTRAL' as const,
      },
      next_actions: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'next_actions',
  });

  useEffect(() => {
    if (open) {
      reset({
        report: {
          content: existingReport?.content || '',
          outcome: existingReport?.outcome || 'NEUTRAL' as const,
        },
        next_actions: [],
      });
    }
  }, [open, reset, existingReport]);

  const addNextAction = () => {
    append({
      action_type_id: 1,
      notes: '',
      due_date: '',
    });
  };

  const onSubmit = async (data: CloseVisitFormData) => {
    try {
      // Filter out empty next_actions
      const submitData = {
        ...data,
        next_actions: data.next_actions?.filter(
          (action) => action.notes && action.notes.trim() !== ''
        ) || [],
      };
      
      await closeVisit.mutateAsync({ id: visitId, data: submitData });
      onOpenChange(false);
      reset();
    } catch (error) {
      // Error handling is done in the hooks
      console.error('Form submission error:', error);
    }
  };

  const handleCancel = () => {
    onOpenChange(false);
    reset();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CheckCircle className="size-5 text-success" />
            Clôturer la visite
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogBody className="space-y-4">
            <div className="text-sm text-muted-foreground bg-muted p-3 rounded">
              <strong>Note:</strong> La clôture de la visite nécessite un compte-rendu détaillé.
              Vous pouvez également définir des actions de suivi.
            </div>

            {/* Report Outcome */}
            <div className="space-y-2">
              <Label htmlFor="report.outcome">
                Résultat de la visite <span className="text-destructive">*</span>
              </Label>
              <Select
                value={watch('report.outcome') || ''}
                onValueChange={(value) => setValue('report.outcome', value as 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL')}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner le résultat" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="POSITIVE">✅ Positif (succès, commande, intérêt confirmé)</SelectItem>
                  <SelectItem value="NEUTRAL">⚪ Neutre (information, suivi nécessaire)</SelectItem>
                  <SelectItem value="NEGATIVE">❌ Négatif (refus, pas d'intérêt)</SelectItem>
                </SelectContent>
              </Select>
              {errors.report?.outcome && (
                <p className="text-sm text-destructive">{errors.report.outcome.message}</p>
              )}
            </div>

            {/* Report Content */}
            <div className="space-y-2">
              <Label htmlFor="report.content">
                Compte-rendu détaillé <span className="text-destructive">*</span>
              </Label>
              <textarea
                id="report.content"
                {...register('report.content')}
                placeholder="Décrivez en détail le déroulement de la visite, les points discutés, les décisions prises, etc."
                className="flex min-h-[200px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs shadow-black/5 placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30 focus-visible:border-ring disabled:cursor-not-allowed disabled:opacity-50"
                aria-invalid={!!errors.report?.content}
              />
              {errors.report?.content && (
                <p className="text-sm text-destructive">{errors.report.content.message}</p>
              )}
              <p className="text-xs text-muted-foreground">
                Soyez aussi détaillé que possible pour faciliter le suivi.
              </p>
            </div>

            {/* Next Actions Section */}
            <div className="space-y-3 pt-4 border-t border-border">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-base">Actions de suivi (optionnel)</Label>
                  <p className="text-sm text-muted-foreground mt-1">
                    Définissez les prochaines actions à effectuer suite à cette visite
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addNextAction}
                >
                  <Plus className="size-4" />
                  Ajouter
                </Button>
              </div>

              {fields.length === 0 && (
                <div className="text-sm text-muted-foreground bg-muted p-4 rounded text-center">
                  Aucune action de suivi définie. Cliquez sur "Ajouter" pour en créer une.
                </div>
              )}

              {fields.map((field, index) => (
                <div
                  key={field.id}
                  className="p-4 rounded-lg border border-border bg-muted/30 space-y-3"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Action #{index + 1}</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => remove(index)}
                    >
                      <Trash2 className="size-4 text-destructive" />
                    </Button>
                  </div>

                  {/* Action Type */}
                  <div className="space-y-2">
                    <Label htmlFor={`next_actions.${index}.action_type_id`}>
                      Type d'action *
                    </Label>
                    <Select
                      value={watch(`next_actions.${index}.action_type_id`)?.toString() || ''}
                      onValueChange={(value) =>
                        setValue(`next_actions.${index}.action_type_id`, parseInt(value))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner un type" />
                      </SelectTrigger>
                      <SelectContent>
                        {actionTypeOptions?.map((type) => (
                          <SelectItem key={type.value} value={type.value.toString()}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.next_actions?.[index]?.action_type_id && (
                      <p className="text-sm text-destructive">
                        {errors.next_actions[index]?.action_type_id?.message}
                      </p>
                    )}
                  </div>

                  {/* Notes */}
                  <div className="space-y-2">
                    <Label htmlFor={`next_actions.${index}.notes`}>
                      Description *
                    </Label>
                    <textarea
                      {...register(`next_actions.${index}.notes`)}
                      placeholder="Décrivez l'action à effectuer (ex: Envoyer le devis RC Pro, Rappeler pour signature...)"
                      className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs shadow-black/5 placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30 focus-visible:border-ring disabled:cursor-not-allowed disabled:opacity-50"
                    />
                    {errors.next_actions?.[index]?.notes && (
                      <p className="text-sm text-destructive">
                        {errors.next_actions[index]?.notes?.message}
                      </p>
                    )}
                  </div>

                  {/* Due Date */}
                  <div className="space-y-2">
                    <Label htmlFor={`next_actions.${index}.due_date`}>
                      Date d'échéance
                    </Label>
                    <Input
                      type="date"
                      {...register(`next_actions.${index}.due_date`)}
                      min={new Date().toISOString().split('T')[0]}
                    />
                    {errors.next_actions?.[index]?.due_date && (
                      <p className="text-sm text-destructive">
                        {errors.next_actions[index]?.due_date?.message}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      Date à laquelle cette action doit être réalisée
                    </p>
                  </div>
                </div>
              ))}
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
              Clôturer la visite
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
