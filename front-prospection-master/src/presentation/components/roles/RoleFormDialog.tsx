import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { rolesService } from '@/infrastructure/api/services/roles.service';
import { Role, Permission } from '@/domain/entities/user.entity';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Alert, AlertDescription } from '@/components/ui/alert';

const roleFormSchema = z.object({
  name: z.string().min(1, 'Le nom est requis').max(255),
  guard_name: z.string().optional(),
  permissions: z.array(z.string()).optional(),
});

type RoleFormValues = z.infer<typeof roleFormSchema>;

interface RoleFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  role: Role | null;
  permissions: Permission[];
  onSuccess: () => void;
}

export function RoleFormDialog({
  open,
  onOpenChange,
  role,
  permissions,
  onSuccess,
}: RoleFormDialogProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<RoleFormValues>({
    resolver: zodResolver(roleFormSchema),
    defaultValues: {
      name: '',
      guard_name: 'web',
      permissions: [],
    },
  });

  useEffect(() => {
    if (role) {
      form.reset({
        name: role.name,
        guard_name: role.guard_name,
        permissions: role.permissions?.map((p) => p.name) || [],
      });
    } else {
      form.reset({
        name: '',
        guard_name: 'web',
        permissions: [],
      });
    }
  }, [role, form]);

  const onSubmit = async (data: RoleFormValues) => {
    try {
      setLoading(true);
      setError(null);
      if (role) {
        await rolesService.updateRole(role.id, {
          name: data.name,
          permissions: data.permissions,
        });
      } else {
        await rolesService.createRole(data);
      }
      onSuccess();
    } catch (error: any) {
      setError(error.response?.data?.message || 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>{role ? 'Modifier le rôle' : 'Créer un rôle'}</DialogTitle>
          <DialogDescription>
            {role
              ? 'Modifiez les informations du rôle et ses permissions'
              : 'Créez un nouveau rôle avec ses permissions'}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nom du rôle</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Manager" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {!role && (
              <FormField
                control={form.control}
                name="guard_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Guard Name</FormLabel>
                    <FormControl>
                      <Input placeholder="web" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="permissions"
              render={() => {
                // Group permissions by category (prefix before the dot)
                const groupedPermissions = permissions.reduce((acc, permission) => {
                  const category = permission.name.split('.')[0] || 'other';
                  if (!acc[category]) {
                    acc[category] = [];
                  }
                  acc[category].push(permission);
                  return acc;
                }, {} as Record<string, typeof permissions>);

                const categoryLabels: Record<string, string> = {
                  clients: 'Clients',
                  'focal-points': 'Points focaux',
                  visits: 'Visites',
                  'follow-ups': 'Actions de suivi',
                  reports: 'Rapports',
                  reminders: 'Rappels',
                  products: 'Produits',
                  'action-types': "Types d'actions",
                  insurers: 'Assureurs',
                  users: 'Utilisateurs',
                  dashboard: 'Tableau de bord',
                  stats: 'Statistiques',
                  other: 'Autres',
                };

                const selectedCount = form.watch('permissions')?.length || 0;
                const totalCount = permissions.length;

                return (
                  <FormItem>
                    <div className="flex items-center justify-between mb-3">
                      <FormLabel className="text-sm font-medium">
                        Permissions ({selectedCount}/{totalCount})
                      </FormLabel>
                      <div className="flex gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-7 text-xs px-3"
                          onClick={() => {
                            form.setValue(
                              'permissions',
                              permissions.map((p) => p.name)
                            );
                          }}
                        >
                          Tout sélectionner
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-7 text-xs px-3"
                          onClick={() => {
                            form.setValue('permissions', []);
                          }}
                        >
                          Tout désélectionner
                        </Button>
                      </div>
                    </div>
                    <ScrollArea className="h-[400px] border rounded-md p-4">
                      <div className="space-y-6">
                        {Object.entries(groupedPermissions)
                          .sort(([a], [b]) => a.localeCompare(b))
                          .map(([category, categoryPermissions]) => (
                            <div key={category} className="space-y-2">
                              <div className="flex items-center justify-between sticky top-0 bg-background py-1.5 border-b">
                                <h4 className="text-xs font-semibold text-primary uppercase tracking-wide">
                                  {categoryLabels[category] || category}
                                </h4>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  className="h-5 text-[10px] px-2"
                                  onClick={() => {
                                    const current = form.watch('permissions') || [];
                                    const categoryPermissionNames = categoryPermissions.map(
                                      (p) => p.name
                                    );
                                    const allSelected = categoryPermissionNames.every((name) =>
                                      current.includes(name)
                                    );

                                    if (allSelected) {
                                      // Deselect all in category
                                      form.setValue(
                                        'permissions',
                                        current.filter(
                                          (name) => !categoryPermissionNames.includes(name)
                                        )
                                      );
                                    } else {
                                      // Select all in category
                                      form.setValue('permissions', [
                                        ...new Set([...current, ...categoryPermissionNames]),
                                      ]);
                                    }
                                  }}
                                >
                                  {(() => {
                                    const current = form.watch('permissions') || [];
                                    const categoryPermissionNames = categoryPermissions.map(
                                      (p) => p.name
                                    );
                                    const allSelected = categoryPermissionNames.every((name) =>
                                      current.includes(name)
                                    );
                                    return allSelected ? 'Désélectionner' : 'Sélectionner';
                                  })()}
                                </Button>
                              </div>
                              <div className="grid grid-cols-2 gap-x-4 gap-y-1 pl-2">
                                {categoryPermissions.map((permission) => (
                                  <FormField
                                    key={permission.id}
                                    control={form.control}
                                    name="permissions"
                                    render={({ field }) => (
                                      <FormItem className="flex items-center space-x-2 space-y-0 rounded hover:bg-muted/50 py-1.5 px-2 transition-colors">
                                        <FormControl>
                                          <Checkbox
                                            checked={field.value?.includes(permission.name)}
                                            onCheckedChange={(checked) => {
                                              const current = field.value || [];
                                              if (checked) {
                                                field.onChange([...current, permission.name]);
                                              } else {
                                                field.onChange(
                                                  current.filter((val) => val !== permission.name)
                                                );
                                              }
                                            }}
                                            className="h-3.5 w-3.5 shrink-0"
                                          />
                                        </FormControl>
                                        <FormLabel className="font-normal cursor-pointer text-xs leading-tight flex-1">
                                          {permission.display_name || permission.name}
                                        </FormLabel>
                                      </FormItem>
                                    )}
                                  />
                                ))}
                              </div>
                            </div>
                          ))}
                      </div>
                    </ScrollArea>
                    <FormMessage />
                  </FormItem>
                );
              }}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={loading}
              >
                Annuler
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? 'Enregistrement...' : role ? 'Mettre à jour' : 'Créer'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
