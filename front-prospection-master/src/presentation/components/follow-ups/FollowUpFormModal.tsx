import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createFollowUpSchema, updateFollowUpSchema } from '@/domain/validation/follow-up.schema';
import { useCreateFollowUp, useUpdateFollowUp, useFollowUp } from '@/presentation/hooks/use-follow-ups';
import { useClientOptions, useActionTypeOptions, useVisitOptions, useContractOptions } from '@/presentation/hooks/use-select-options';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogBody, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';

interface FollowUpFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: 'create' | 'edit';
  followUp?: any;
  followUpId?: number;
  defaultType?: 'Visit' | 'Client' | 'ClientContract';
  defaultId?: number;
}

export function FollowUpFormModal({
  open,
  onOpenChange,
  mode,
  followUp,
  followUpId,
  defaultType = 'Client',
  defaultId,
}: FollowUpFormModalProps) {
  const createFollowUp = useCreateFollowUp();
  const updateFollowUp = useUpdateFollowUp();
  const { data: loadedFollowUp, isLoading: isLoadingFollowUp } = useFollowUp(followUpId || 0);
  
  const [followupableType, setFollowupableType] = useState<'Visit' | 'Client' | 'ClientContract'>(defaultType);
  const [selectedClientId, setSelectedClientId] = useState<number | undefined>(defaultId);

  const { data: clientOptions } = useClientOptions();
  const { data: actionTypeOptions } = useActionTypeOptions();
  const { data: visitOptions } = useVisitOptions(selectedClientId);
  const { data: contractOptions } = useContractOptions(selectedClientId);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue,
    watch,
  } = useForm<any>({
    resolver: zodResolver(mode === 'create' ? createFollowUpSchema : updateFollowUpSchema),
    defaultValues: mode === 'create' ? {
      followupable_type: defaultType,
      followupable_id: defaultId || 0,
      action_type_id: 0,
      notes: '',
      next_action_type_id: null,
      next_action_date: '',
    } : undefined,
  });

  const followupableId = watch('followupable_id');

  // Load follow-up data for edit mode
  useEffect(() => {
    if (mode === 'edit' && (followUp || loadedFollowUp)) {
      const data = followUp || loadedFollowUp;
      if (data) {
        reset({
          action_type_id: data.action_type?.id || 0,
          notes: data.notes || '',
          next_action_type_id: data.next_action?.type?.id || null,
          next_action_date: data.next_action?.date || '',
        });
      }
    }
  }, [mode, followUp, loadedFollowUp, reset]);

  // Reset form when modal closes
  useEffect(() => {
    if (!open) {
      reset();
      setFollowupableType(defaultType);
      setSelectedClientId(defaultId);
    }
  }, [open, reset, defaultType, defaultId]);

  const onSubmit = async (data: any) => {
    try {
      if (mode === 'create') {
        await createFollowUp.mutateAsync(data);
      } else if (followUpId) {
        await updateFollowUp.mutateAsync({ id: followUpId, data });
      }
      onOpenChange(false);
    } catch (error) {
      console.error('Error saving follow-up:', error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {mode === 'create' ? 'Créer un suivi' : 'Modifier le suivi'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogBody className="space-y-4">
            {mode === 'create' && (
              <>
                {/* Followupable Type */}
                <div className="space-y-2">
                  <Label htmlFor="followupable_type">Type de lien</Label>
                  <Select
                    value={followupableType}
                    onValueChange={(value: any) => {
                      setFollowupableType(value);
                      setValue('followupable_type', value);
                      setValue('followupable_id', 0);
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Client">Client</SelectItem>
                      <SelectItem value="Visit">Visite</SelectItem>
                      <SelectItem value="ClientContract">Contrat</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Client Selection (for Visit and Contract) */}
                {(followupableType === 'Visit' || followupableType === 'ClientContract') && (
                  <div className="space-y-2">
                    <Label>Client</Label>
                    <Select
                      value={selectedClientId?.toString() || ''}
                      onValueChange={(value) => setSelectedClientId(parseInt(value))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner un client" />
                      </SelectTrigger>
                      <SelectContent>
                        {clientOptions?.map((client) => (
                          <SelectItem key={client.value} value={client.value.toString()}>
                            {client.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {/* Followupable ID Selection - Client */}
                {followupableType === 'Client' && (
                  <div className="space-y-2">
                    <Label htmlFor="followupable_id">Client *</Label>
                    <Select
                      value={followupableId?.toString() || ''}
                      onValueChange={(value) => setValue('followupable_id', parseInt(value))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner un client" />
                      </SelectTrigger>
                      <SelectContent>
                        {clientOptions?.map((client) => (
                          <SelectItem key={client.value} value={client.value.toString()}>
                            {client.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.followupable_id && (
                      <p className="text-sm text-destructive">{errors.followupable_id.message as string}</p>
                    )}
                  </div>
                )}

                {/* Followupable ID Selection - Visit */}
                {followupableType === 'Visit' && selectedClientId && (
                  <div className="space-y-2">
                    <Label htmlFor="followupable_id">Visite *</Label>
                    <Select
                      value={followupableId?.toString() || ''}
                      onValueChange={(value) => setValue('followupable_id', parseInt(value))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner une visite" />
                      </SelectTrigger>
                      <SelectContent>
                        {visitOptions && visitOptions.length > 0 ? (
                          visitOptions.map((visit) => (
                            <SelectItem key={visit.value} value={visit.value.toString()}>
                              {visit.label}
                            </SelectItem>
                          ))
                        ) : (
                          <SelectItem value="0" disabled>Aucune visite disponible</SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                    {errors.followupable_id && (
                      <p className="text-sm text-destructive">{errors.followupable_id.message as string}</p>
                    )}
                  </div>
                )}

                {/* Followupable ID Selection - Contract */}
                {followupableType === 'ClientContract' && selectedClientId && (
                  <div className="space-y-2">
                    <Label htmlFor="followupable_id">Contrat *</Label>
                    <Select
                      value={followupableId?.toString() || ''}
                      onValueChange={(value) => setValue('followupable_id', parseInt(value))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner un contrat" />
                      </SelectTrigger>
                      <SelectContent>
                        {contractOptions && contractOptions.length > 0 ? (
                          contractOptions.map((contract) => (
                            <SelectItem key={contract.value} value={contract.value.toString()}>
                              {contract.label}
                            </SelectItem>
                          ))
                        ) : (
                          <SelectItem value="0" disabled>Aucun contrat disponible</SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                    {errors.followupable_id && (
                      <p className="text-sm text-destructive">{errors.followupable_id.message as string}</p>
                    )}
                  </div>
                )}
              </>
            )}

            {/* Action Type */}
            <div className="space-y-2">
              <Label htmlFor="action_type_id">Type d'action</Label>
              <Select
                value={watch('action_type_id')?.toString() || ''}
                onValueChange={(value) => setValue('action_type_id', parseInt(value))}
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
              {errors.action_type_id && (
                <p className="text-sm text-destructive">{errors.action_type_id.message as string}</p>
              )}
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes">Notes *</Label>
              <Textarea
                id="notes"
                rows={4}
                placeholder="Détails de l'action réalisée ou planifiée..."
                {...register('notes')}
              />
              {errors.notes && (
                <p className="text-sm text-destructive">{errors.notes.message as string}</p>
              )}
            </div>

            {/* Divider */}
            <div className="border-t border-border my-4"></div>
            <h3 className="text-sm font-medium text-muted-foreground mb-4">Prochaine action (optionnel)</h3>

            {/* Next Action Type */}
            <div className="space-y-2">
              <Label htmlFor="next_action_type_id">Type de prochaine action</Label>
              <Select
                value={watch('next_action_type_id')?.toString() || 'none'}
                onValueChange={(value) => setValue('next_action_type_id', value === 'none' ? null : parseInt(value))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Aucune prochaine action" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Aucune</SelectItem>
                  {actionTypeOptions?.map((type) => (
                    <SelectItem key={type.value} value={type.value.toString()}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Planifiez une action de suivi à réaliser après celle-ci
              </p>
            </div>

            {/* Next Action Date */}
            {watch('next_action_type_id') && watch('next_action_type_id') !== 'none' && (
              <div className="space-y-2">
                <Label htmlFor="next_action_date">Date de la prochaine action *</Label>
                <Input
                  id="next_action_date"
                  type="date"
                  {...register('next_action_date')}
                />
                {errors.next_action_date && (
                  <p className="text-sm text-destructive">{errors.next_action_date.message as string}</p>
                )}
              </div>
            )}
          </DialogBody>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Annuler
            </Button>
            <Button type="submit" disabled={isSubmitting || createFollowUp.isPending || updateFollowUp.isPending}>
              {(isSubmitting || createFollowUp.isPending || updateFollowUp.isPending) && (
                <Loader2 className="size-4 animate-spin mr-2" />
              )}
              {mode === 'create' ? 'Créer' : 'Enregistrer'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
