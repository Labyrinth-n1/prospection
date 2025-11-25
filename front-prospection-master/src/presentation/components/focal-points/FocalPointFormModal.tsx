import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  createFocalPointSchema,
  updateFocalPointSchema,
  CreateFocalPointFormData,
  UpdateFocalPointFormData,
} from '@/domain/validation/focal-point.schema';
import { useCreateFocalPoint, useUpdateFocalPoint } from '@/presentation/hooks/use-focal-points';
import { FocalPoint } from '@/domain/entities/focal-point.entity';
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

interface FocalPointFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: 'create' | 'edit';
  clientId: number;
  focalPoint?: FocalPoint;
}

export function FocalPointFormModal({
  open,
  onOpenChange,
  mode,
  clientId,
  focalPoint,
}: FocalPointFormModalProps) {
  const createFocalPoint = useCreateFocalPoint();
  const updateFocalPoint = useUpdateFocalPoint();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue,
    watch,
  } = useForm<CreateFocalPointFormData | UpdateFocalPointFormData>({
    resolver: zodResolver(mode === 'create' ? createFocalPointSchema : updateFocalPointSchema),
    defaultValues:
      mode === 'edit' && focalPoint
        ? {
            name: focalPoint.name,
            type: focalPoint.type,
            contact_name: focalPoint.contact_name || '',
            role: focalPoint.role || '',
            email: focalPoint.email || '',
            phone: focalPoint.phone || '',
            address: focalPoint.address || '',
            postal_code: focalPoint.postal_code || '',
            city: focalPoint.city || '',
            country: focalPoint.country || '',
            notes: focalPoint.notes || '',
          }
        : {
            name: '',
            type: 'CONTACT',
            contact_name: '',
            role: '',
            email: '',
            phone: '',
            address: '',
            postal_code: '',
            city: '',
            country: '',
            notes: '',
          },
  });

  const typeValue = watch('type');

  useEffect(() => {
    if (open && mode === 'edit' && focalPoint) {
      reset({
        name: focalPoint.name,
        type: focalPoint.type,
        contact_name: focalPoint.contact_name || '',
        role: focalPoint.role || '',
        email: focalPoint.email || '',
        phone: focalPoint.phone || '',
        address: focalPoint.address || '',
        postal_code: focalPoint.postal_code || '',
        city: focalPoint.city || '',
        country: focalPoint.country || '',
        notes: focalPoint.notes || '',
      });
    } else if (open && mode === 'create') {
      reset({
        name: '',
        type: 'CONTACT',
        contact_name: '',
        role: '',
        email: '',
        phone: '',
        address: '',
        postal_code: '',
        city: '',
        country: '',
        notes: '',
      });
    }
  }, [open, mode, focalPoint, reset]);

  const onSubmit = async (data: CreateFocalPointFormData | UpdateFocalPointFormData) => {
    try {
      if (mode === 'create') {
        await createFocalPoint.mutateAsync({
          clientId,
          data: data as CreateFocalPointFormData,
        });
      } else if (focalPoint) {
        await updateFocalPoint.mutateAsync({
          clientId,
          id: focalPoint.id,
          data: data as UpdateFocalPointFormData,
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
            {mode === 'create' ? 'Créer un nouveau point focal' : 'Modifier le point focal'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogBody className="space-y-4">
            {/* Name and Type */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">
                  Nom du point focal <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="name"
                  {...register('name')}
                  placeholder="Ex: Siège social, Bureau Paris..."
                  aria-invalid={!!errors.name}
                />
                {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="type">
                  Type <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={typeValue}
                  onValueChange={(value) =>
                    setValue('type', value as 'SITE' | 'CONTACT' | 'MIXED')
                  }
                >
                  <SelectTrigger id="type" aria-invalid={!!errors.type}>
                    <SelectValue placeholder="Sélectionner le type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SITE">Site</SelectItem>
                    <SelectItem value="CONTACT">Contact</SelectItem>
                    <SelectItem value="MIXED">Site & Contact</SelectItem>
                  </SelectContent>
                </Select>
                {errors.type && <p className="text-sm text-destructive">{errors.type.message}</p>}
              </div>
            </div>

            {/* Contact Name and Role */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="contact_name">Nom du contact</Label>
                <Input
                  id="contact_name"
                  {...register('contact_name')}
                  placeholder="Nom de la personne"
                />
                {errors.contact_name && (
                  <p className="text-sm text-destructive">{errors.contact_name.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="role">Fonction</Label>
                <Input
                  id="role"
                  {...register('role')}
                  placeholder="Ex: Directeur, Responsable..."
                />
                {errors.role && <p className="text-sm text-destructive">{errors.role.message}</p>}
              </div>
            </div>

            {/* Email and Phone */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  {...register('email')}
                  placeholder="email@exemple.com"
                  aria-invalid={!!errors.email}
                />
                {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Téléphone</Label>
                <Input
                  id="phone"
                  {...register('phone')}
                  placeholder="+33 1 23 45 67 89"
                  aria-invalid={!!errors.phone}
                />
                {errors.phone && <p className="text-sm text-destructive">{errors.phone.message}</p>}
              </div>
            </div>

            {/* Address */}
            <div className="space-y-2">
              <Label htmlFor="address">Adresse</Label>
              <Input id="address" {...register('address')} placeholder="Adresse postale" />
              {errors.address && (
                <p className="text-sm text-destructive">{errors.address.message}</p>
              )}
            </div>

            {/* City, Postal Code, Country */}
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="city">Ville</Label>
                <Input id="city" {...register('city')} placeholder="Ville" />
                {errors.city && <p className="text-sm text-destructive">{errors.city.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="postal_code">Code postal</Label>
                <Input id="postal_code" {...register('postal_code')} placeholder="75001" />
                {errors.postal_code && (
                  <p className="text-sm text-destructive">{errors.postal_code.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="country">Pays</Label>
                <Input id="country" {...register('country')} placeholder="Pays" />
                {errors.country && (
                  <p className="text-sm text-destructive">{errors.country.message}</p>
                )}
              </div>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <textarea
                id="notes"
                {...register('notes')}
                placeholder="Notes supplémentaires..."
                className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs shadow-black/5 placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30 focus-visible:border-ring disabled:cursor-not-allowed disabled:opacity-50"
              />
              {errors.notes && <p className="text-sm text-destructive">{errors.notes.message}</p>}
            </div>
          </DialogBody>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleCancel} disabled={isSubmitting}>
              Annuler
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="size-4 animate-spin" />}
              {mode === 'create' ? 'Créer le point focal' : 'Enregistrer'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
