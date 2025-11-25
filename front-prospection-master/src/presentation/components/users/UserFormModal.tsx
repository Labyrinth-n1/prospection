/**
 * User Form Modal
 * Modal for creating and editing users
 */

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  useCreateUser,
  useUpdateUser,
  useManagersList,
  useRolesList,
} from '@/presentation/hooks/use-users';
import { createUserSchema, updateUserSchema } from '@/domain/validation/user.schema';
import type { UserResource } from '@/domain/types/user.types';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Loader2 } from 'lucide-react';

interface UserFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user?: UserResource | null;
  onSuccess?: () => void;
}

interface UserFormData {
  name: string;
  email: string;
  password?: string;
  password_confirmation?: string;
  manager_id?: number | null;
  is_active: boolean;
  roles: string[];
}

export function UserFormModal({ open, onOpenChange, user, onSuccess }: UserFormModalProps) {
  const isEditing = !!user;
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const { data: managers } = useManagersList();
  const { data: roles } = useRolesList();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue,
    watch,
  } = useForm<any>({
    resolver: zodResolver(isEditing ? updateUserSchema : createUserSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      password_confirmation: '',
      manager_id: null,
      is_active: true,
      roles: [],
    },
  });

  const selectedRoles = watch('roles') || [];

  // Reset form when modal opens/closes or user changes
  useEffect(() => {
    if (open) {
      if (user) {
        reset({
          name: user.name,
          email: user.email,
          password: '',
          password_confirmation: '',
          manager_id: user.manager?.id || null,
          is_active: user.is_active,
          roles: user.roles?.map((r) => r.name) || [],
        });
      } else {
        reset({
          name: '',
          email: '',
          password: '',
          password_confirmation: '',
          manager_id: null,
          is_active: true,
          roles: [],
        });
      }
    }
  }, [open, user, reset]);

  const onSubmit = async (data: UserFormData) => {
    try {
      // Clean up empty password fields for edit
      const submitData = { ...data };
      if (isEditing && !submitData.password) {
        delete submitData.password;
        delete submitData.password_confirmation;
      }

      if (isEditing && user) {
        await updateUser.mutateAsync({
          id: user.id,
          data: submitData,
        });
      } else {
        await createUser.mutateAsync(submitData);
      }

      onOpenChange(false);
      onSuccess?.();
    } catch (error) {
      // Error is handled by the mutation hooks
      console.error('Form submission error:', error);
    }
  };

  const toggleRole = (roleName: string) => {
    const currentRoles = selectedRoles;
    if (currentRoles.includes(roleName)) {
      setValue(
        'roles',
        currentRoles.filter((r) => r !== roleName)
      );
    } else {
      setValue('roles', [...currentRoles, roleName]);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Modifier l\'utilisateur' : 'Nouvel utilisateur'}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Modifiez les informations de l\'utilisateur'
              : 'Créez un nouvel utilisateur dans le système'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Informations de base</h3>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">
                  Nom complet <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="name"
                  {...register('name')}
                  placeholder="Jean Dupont"
                  className={errors.name ? 'border-red-500' : ''}
                />
                {errors.name && (
                  <p className="text-sm text-red-500">{errors.name.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">
                  Email <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="email"
                  type="email"
                  {...register('email')}
                  placeholder="jean.dupont@example.com"
                  className={errors.email ? 'border-red-500' : ''}
                />
                {errors.email && (
                  <p className="text-sm text-red-500">{errors.email.message}</p>
                )}
              </div>
            </div>

            {/* Password fields */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="password">
                  Mot de passe {!isEditing && <span className="text-red-500">*</span>}
                </Label>
                <Input
                  id="password"
                  type="password"
                  {...register('password')}
                  placeholder={isEditing ? 'Laisser vide pour ne pas changer' : '••••••••'}
                  className={errors.password ? 'border-red-500' : ''}
                />
                {errors.password && (
                  <p className="text-sm text-red-500">{errors.password.message}</p>
                )}
                {!isEditing && (
                  <p className="text-xs text-muted-foreground">
                    Laisser vide pour générer automatiquement
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password_confirmation">Confirmer le mot de passe</Label>
                <Input
                  id="password_confirmation"
                  type="password"
                  {...register('password_confirmation')}
                  placeholder="••••••••"
                  className={errors.password_confirmation ? 'border-red-500' : ''}
                />
                {errors.password_confirmation && (
                  <p className="text-sm text-red-500">
                    {errors.password_confirmation.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Hierarchy */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Hiérarchie</h3>

            <div className="space-y-2">
              <Label htmlFor="manager_id">Manager</Label>
              <Select
                value={watch('manager_id')?.toString() || 'none'}
                onValueChange={(value) =>
                  setValue('manager_id', value === 'none' ? null : parseInt(value))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un manager" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Aucun manager</SelectItem>
                  {managers?.map((manager) => (
                    <SelectItem key={manager.id} value={manager.id}>
                      {manager.name} ({manager.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Roles */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium">
              Rôles <span className="text-red-500">*</span>
            </h3>

            <div className="space-y-2">
              {roles?.map((role) => (
                <div key={role.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={`role-${role.id}`}
                    checked={selectedRoles.includes(role.name)}
                    onCheckedChange={() => toggleRole(role.name)}
                  />
                  <Label
                    htmlFor={`role-${role.id}`}
                    className="text-sm font-normal cursor-pointer"
                  >
                    {role.name}
                  </Label>
                </div>
              ))}
            </div>
            {errors.roles && <p className="text-sm text-red-500">{errors.roles.message}</p>}
          </div>

          {/* Status */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Statut</h3>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="is_active"
                checked={watch('is_active')}
                onCheckedChange={(checked) => setValue('is_active', checked as boolean)}
              />
              <Label htmlFor="is_active" className="text-sm font-normal cursor-pointer">
                Compte actif
              </Label>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Annuler
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 size-4 animate-spin" />}
              {isEditing ? 'Mettre à jour' : 'Créer'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
