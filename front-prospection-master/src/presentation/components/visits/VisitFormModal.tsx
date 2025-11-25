import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  createVisitSchema,
  updateVisitSchema,
  CreateVisitFormData,
  UpdateVisitFormData,
} from '@/domain/validation/visit.schema';
import { useCreateVisit, useUpdateVisit } from '@/presentation/hooks/use-visits';
import { useClients } from '@/presentation/hooks/use-clients';
import { useFocalPoints } from '@/presentation/hooks/use-focal-points';
import { useAssignableUsers, useManagersList } from '@/presentation/hooks/use-users';
import { Visit } from '@/domain/entities/visit.entity';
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
import { format } from 'date-fns';

interface VisitFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: 'create' | 'edit';
  visit?: Visit;
  defaultClientId?: number;
}

export function VisitFormModal({ open, onOpenChange, mode, visit, defaultClientId }: VisitFormModalProps) {
  const createVisit = useCreateVisit();
  const updateVisit = useUpdateVisit();
  const [selectedClientId, setSelectedClientId] = useState<number | undefined>(
    visit?.client_id || defaultClientId
  );
  const [userSearchQuery, setUserSearchQuery] = useState('');

  // Fetch clients for dropdown
  const { data: clientsData } = useClients({ per_page: 100 });

  // Fetch focal points for selected client
  const { data: focalPointsData } = useFocalPoints(selectedClientId || 0);

  // Fetch assignable users for participant assignment
  const { data: assignableUsers, isLoading: isLoadingAssignable } = useAssignableUsers();

  // Fetch managers for lead user selection
  const { data: managersList, isLoading: isLoadingManagers } = useManagersList();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue,
    watch,
  } = useForm<CreateVisitFormData | UpdateVisitFormData>({
    resolver: zodResolver(mode === 'create' ? createVisitSchema : updateVisitSchema),
    defaultValues:
      mode === 'edit' && visit
        ? {
            client_id: visit.client_id,
            focal_point_id: visit.focal_point_id,
            scheduled_at: visit.scheduled_at
              ? format(new Date(visit.scheduled_at), "yyyy-MM-dd'T'HH:mm")
              : '',
            reason: visit.reason || '',
            lead_user_id: visit.lead_user_id,
            assigned_users: visit.assigned_users || [],
          }
        : {
            client_id: defaultClientId,
            focal_point_id: null,
            scheduled_at: '',
            reason: '',
            status: 'PLANNED',
            lead_user_id: null,
            assigned_users: [],
          },
  });

  const clientIdValue = watch('client_id');
  const focalPointIdValue = watch('focal_point_id');
  const leadUserIdValue = watch('lead_user_id');
  const assignedUsersValue = watch('assigned_users');

  useEffect(() => {
    if (clientIdValue) {
      setSelectedClientId(clientIdValue);
    }
  }, [clientIdValue]);

  useEffect(() => {
    if (open && mode === 'edit' && visit) {
      // Extract user IDs from assigned_users or assignments
      let assignedUserIds: number[] = [];
      
      if (visit.assigned_users && Array.isArray(visit.assigned_users)) {
        // If assigned_users is already an array of IDs
        assignedUserIds = visit.assigned_users;
      } else if (visit.assignments && Array.isArray(visit.assignments)) {
        // If we have assignments array with assignment objects
        assignedUserIds = visit.assignments
          .map((assignment: any) => assignment.user_id)
          .filter((id: number) => id !== undefined && id !== null);
      }

      // Extract lead_user_id from assignments where is_lead is true
      let leadUserId: number | null = null;
      
      if (visit.lead_user_id) {
        // If API returns lead_user_id directly
        leadUserId = visit.lead_user_id;
      } else if (visit.lead_user) {
        // If API returns lead_user object
        leadUserId = (visit.lead_user as any).id;
      } else if (visit.assignments && Array.isArray(visit.assignments)) {
        // If we need to find the lead from assignments
        const leadAssignment = visit.assignments.find((assignment: any) => assignment.is_lead === true);
        if (leadAssignment) {
          leadUserId = leadAssignment.user_id;
        }
      }

      console.log('Edit mode - Extracted lead user ID:', leadUserId);
      console.log('Extracted assigned user IDs:', assignedUserIds);

      reset({
        client_id: visit.client_id,
        focal_point_id: visit.focal_point_id,
        scheduled_at: visit.scheduled_at
          ? format(new Date(visit.scheduled_at), "yyyy-MM-dd'T'HH:mm")
          : '',
        reason: visit.reason || '',
        lead_user_id: leadUserId,
        assigned_users: assignedUserIds,
      });
      setSelectedClientId(visit.client_id);
      setUserSearchQuery(''); // Reset search query
    } else if (open && mode === 'create') {
      reset({
        client_id: defaultClientId,
        focal_point_id: null,
        scheduled_at: '',
        reason: '',
        status: 'PLANNED',
        lead_user_id: null,
        assigned_users: [],
      });
      setSelectedClientId(defaultClientId);
      setUserSearchQuery(''); // Reset search query
    }
  }, [open, mode, visit, reset, defaultClientId]);

  const onSubmit = async (data: CreateVisitFormData | UpdateVisitFormData) => {
    try {
      // Convert datetime-local to ISO string
      const submitData = {
        ...data,
        scheduled_at: data.scheduled_at ? new Date(data.scheduled_at).toISOString() : '',
      };

      if (mode === 'create') {
        await createVisit.mutateAsync(submitData as CreateVisitFormData);
      } else if (visit) {
        await updateVisit.mutateAsync({
          id: visit.id,
          data: submitData as UpdateVisitFormData,
        });
      }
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
          <DialogTitle>
            {mode === 'create' ? 'Créer une nouvelle visite' : 'Modifier la visite'}
          </DialogTitle>
        </DialogHeader>

        <form key={`visit-form-${mode}-${visit?.id || 'new'}`} onSubmit={handleSubmit(onSubmit)}>
          <DialogBody className="space-y-4">
            {/* Client Selection */}
            <div className="space-y-2">
              <Label htmlFor="client_id">
                Client <span className="text-destructive">*</span>
              </Label>
              <Select
                value={clientIdValue?.toString()}
                onValueChange={(value) => {
                  setValue('client_id', parseInt(value));
                  setValue('focal_point_id', null); // Reset focal point when client changes
                }}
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
                <p className="text-sm text-destructive">{errors.client_id.message}</p>
              )}
            </div>

            {/* Focal Point Selection */}
            {selectedClientId && (
              <div className="space-y-2">
                <Label htmlFor="focal_point_id">Point focal (optionnel)</Label>
                <Select
                  value={focalPointIdValue?.toString() || 'none'}
                  onValueChange={(value) =>
                    setValue('focal_point_id', value === 'none' ? null : parseInt(value))
                  }
                >
                  <SelectTrigger id="focal_point_id">
                    <SelectValue placeholder="Sélectionner un point focal" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Aucun</SelectItem>
                    {focalPointsData?.map((focalPoint) => (
                      <SelectItem key={focalPoint.id} value={focalPoint.id.toString()}>
                        {focalPoint.name} {focalPoint.role ? `- ${focalPoint.role}` : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.focal_point_id && (
                  <p className="text-sm text-destructive">{errors.focal_point_id.message}</p>
                )}
              </div>
            )}

            {/* Scheduled Date and Time */}
            <div className="space-y-2">
              <Label htmlFor="scheduled_at">
                Date et heure prévues <span className="text-destructive">*</span>
              </Label>
              <Input
                id="scheduled_at"
                type="datetime-local"
                {...register('scheduled_at')}
                aria-invalid={!!errors.scheduled_at}
              />
              {errors.scheduled_at && (
                <p className="text-sm text-destructive">{errors.scheduled_at.message}</p>
              )}
            </div>

            {/* Reason */}
            <div className="space-y-2">
              <Label htmlFor="reason">Motif de la visite</Label>
              <textarea
                id="reason"
                {...register('reason')}
                placeholder="Décrivez le motif de la visite..."
                className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs shadow-black/5 placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30 focus-visible:border-ring disabled:cursor-not-allowed disabled:opacity-50"
              />
              {errors.reason && (
                <p className="text-sm text-destructive">{errors.reason.message}</p>
              )}
            </div>

            {/* Lead User Selection */}
            <div className="space-y-2">
              <Label htmlFor="lead_user_id">Responsable de la visite (optionnel)</Label>
              <Select
                key={`lead-user-${leadUserIdValue || 'none'}`}
                value={leadUserIdValue ? leadUserIdValue.toString() : 'none'}
                onValueChange={(value) => {
                  const newValue = value === 'none' ? null : parseInt(value);
                  setValue('lead_user_id', newValue, { shouldValidate: true });
                }}
                disabled={isLoadingManagers}
              >
                <SelectTrigger id="lead_user_id">
                  <SelectValue placeholder={isLoadingManagers ? "Chargement..." : "Sélectionner un responsable"} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Aucun</SelectItem>
                  {managersList?.map((user) => (
                    <SelectItem key={user.id} value={user.id.toString()}>
                      {user.name} ({user.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.lead_user_id && (
                <p className="text-sm text-destructive">{errors.lead_user_id.message}</p>
              )}
            </div>

            {/* Assigned Users Selection */}
            <div className="space-y-2">
              <Label htmlFor="assigned_users">Participants assignés (optionnel)</Label>
              {isLoadingAssignable ? (
                <p className="text-sm text-muted-foreground">Chargement des utilisateurs...</p>
              ) : (
                <>
                  {/* Search input for users */}
                  {assignableUsers && assignableUsers.length > 5 && (
                    <Input
                      type="text"
                      placeholder="Rechercher un utilisateur..."
                      value={userSearchQuery}
                      onChange={(e) => setUserSearchQuery(e.target.value)}
                      className="mb-2"
                    />
                  )}
                  <div className="space-y-2 max-h-[200px] overflow-y-auto border rounded-md p-3">
                    {assignableUsers && assignableUsers.length > 0 ? (
                      assignableUsers
                        .filter((user) => {
                          if (!userSearchQuery) return true;
                          const query = userSearchQuery.toLowerCase();
                          return (
                            user.name.toLowerCase().includes(query) ||
                            user.email.toLowerCase().includes(query)
                          );
                        })
                        .map((user) => {
                          const userId = parseInt(user.id);
                          return (
                            <div key={user.id} className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                id={`user-${user.id}`}
                                checked={assignedUsersValue?.includes(userId) || false}
                                onChange={(e) => {
                                  const currentUsers = assignedUsersValue || [];
                                  if (e.target.checked) {
                                    setValue('assigned_users', [...currentUsers, userId]);
                                  } else {
                                    setValue(
                                      'assigned_users',
                                      currentUsers.filter((id) => id !== userId)
                                    );
                                  }
                                }}
                                className="size-4 rounded border-input"
                              />
                              <Label htmlFor={`user-${user.id}`} className="font-normal cursor-pointer">
                                {user.name} ({user.email})
                              </Label>
                            </div>
                          );
                        })
                    ) : (
                      <p className="text-sm text-muted-foreground">Aucun utilisateur disponible</p>
                    )}
                  </div>
                </>
              )}
              {errors.assigned_users && (
                <p className="text-sm text-destructive">{errors.assigned_users.message}</p>
              )}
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
              {mode === 'create' ? 'Créer la visite' : 'Enregistrer'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
