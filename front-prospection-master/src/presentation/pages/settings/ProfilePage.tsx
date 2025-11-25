/**
 * Profile Page
 * Page for users to manage their own profile information
 */

import { useState } from 'react';
import { useAuth } from '@/infrastructure/auth/AuthContext';
import { useUpdateUser } from '@/presentation/hooks/use-users';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Loader2, User, Mail, Save, Key } from 'lucide-react';

// Profile update schema
const profileSchema = z.object({
  name: z.string().min(1, 'Le nom est requis').max(255),
  email: z.string().email('Email invalide'),
});

// Password change schema
const passwordSchema = z
  .object({
    current_password: z.string().min(1, 'Le mot de passe actuel est requis'),
    password: z.string().min(8, 'Le mot de passe doit contenir au moins 8 caractères'),
    password_confirmation: z.string(),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: 'Les mots de passe ne correspondent pas',
    path: ['password_confirmation'],
  });

type ProfileFormData = z.infer<typeof profileSchema>;
type PasswordFormData = z.infer<typeof passwordSchema>;

export function ProfilePage() {
  const { user } = useAuth();
  const updateUser = useUpdateUser();
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  // Profile form
  const {
    register: registerProfile,
    handleSubmit: handleSubmitProfile,
    formState: { errors: profileErrors, isSubmitting: isSubmittingProfile },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
    },
  });

  // Password form
  const {
    register: registerPassword,
    handleSubmit: handleSubmitPassword,
    formState: { errors: passwordErrors, isSubmitting: isSubmittingPassword },
    reset: resetPasswordForm,
  } = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
  });

  const onSubmitProfile = async (data: ProfileFormData) => {
    if (!user) return;

    try {
      await updateUser.mutateAsync({
        id: user.id,
        data: {
          name: data.name,
          email: data.email,
        },
      });
      toast.success('Profil mis à jour avec succès');
    } catch (error) {
      toast.error('Erreur lors de la mise à jour du profil');
    }
  };

  const onSubmitPassword = async (data: PasswordFormData) => {
    if (!user) return;

    try {
      await updateUser.mutateAsync({
        id: user.id,
        data: {
          password: data.password,
          password_confirmation: data.password_confirmation,
        },
      });
      toast.success('Mot de passe modifié avec succès');
      resetPasswordForm();
      setIsChangingPassword(false);
    } catch (error) {
      toast.error('Erreur lors du changement de mot de passe');
    }
  };

  if (!user) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="size-8 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Mon Profil</h1>
        <p className="text-muted-foreground mt-1">
          Gérez vos informations personnelles et vos préférences
        </p>
      </div>

      {/* Profile Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="size-5" />
            Informations Personnelles
          </CardTitle>
          <CardDescription>
            Mettez à jour vos informations de profil
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmitProfile(onSubmitProfile)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nom complet</Label>
              <Input
                id="name"
                {...registerProfile('name')}
                placeholder="Votre nom"
                disabled={isSubmittingProfile}
              />
              {profileErrors.name && (
                <p className="text-sm text-red-500">{profileErrors.name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  {...registerProfile('email')}
                  placeholder="votre.email@example.com"
                  className="pl-9"
                  disabled={isSubmittingProfile}
                />
              </div>
              {profileErrors.email && (
                <p className="text-sm text-red-500">{profileErrors.email.message}</p>
              )}
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={isSubmittingProfile}>
                {isSubmittingProfile ? (
                  <>
                    <Loader2 className="size-4 mr-2 animate-spin" />
                    Enregistrement...
                  </>
                ) : (
                  <>
                    <Save className="size-4 mr-2" />
                    Enregistrer
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Account Information */}
      <Card>
        <CardHeader>
          <CardTitle>Informations du Compte</CardTitle>
          <CardDescription>Détails de votre compte</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-muted-foreground">Statut</Label>
              <p className="mt-1">
                <span
                  className={`px-2 py-1 rounded-full text-xs ${
                    user.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}
                >
                  {user.is_active ? 'Actif' : 'Inactif'}
                </span>
              </p>
            </div>
            <div>
              <Label className="text-muted-foreground">Rôles</Label>
              <div className="flex flex-wrap gap-1 mt-1">
                {user.roles?.map((role) => (
                  <span
                    key={role.id}
                    className="px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800"
                  >
                    {role.name}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <Separator />
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-muted-foreground">Dernière connexion</Label>
              <p className="mt-1">
                {user.last_login_at
                  ? new Date(user.last_login_at).toLocaleString('fr-FR')
                  : 'Jamais'}
              </p>
            </div>
            <div>
              <Label className="text-muted-foreground">Membre depuis</Label>
              <p className="mt-1">
                {user.created_at
                  ? new Date(user.created_at).toLocaleDateString('fr-FR')
                  : 'N/A'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Security - Change Password */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="size-5" />
            Sécurité
          </CardTitle>
          <CardDescription>
            Gérez votre mot de passe et vos paramètres de sécurité
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!isChangingPassword ? (
            <Button variant="outline" onClick={() => setIsChangingPassword(true)}>
              <Key className="size-4 mr-2" />
              Changer le mot de passe
            </Button>
          ) : (
            <form onSubmit={handleSubmitPassword(onSubmitPassword)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="current_password">Mot de passe actuel</Label>
                <Input
                  id="current_password"
                  type="password"
                  {...registerPassword('current_password')}
                  placeholder="Votre mot de passe actuel"
                  disabled={isSubmittingPassword}
                />
                {passwordErrors.current_password && (
                  <p className="text-sm text-red-500">
                    {passwordErrors.current_password.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Nouveau mot de passe</Label>
                <Input
                  id="password"
                  type="password"
                  {...registerPassword('password')}
                  placeholder="Nouveau mot de passe (min. 8 caractères)"
                  disabled={isSubmittingPassword}
                />
                {passwordErrors.password && (
                  <p className="text-sm text-red-500">{passwordErrors.password.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password_confirmation">Confirmer le mot de passe</Label>
                <Input
                  id="password_confirmation"
                  type="password"
                  {...registerPassword('password_confirmation')}
                  placeholder="Confirmez le nouveau mot de passe"
                  disabled={isSubmittingPassword}
                />
                {passwordErrors.password_confirmation && (
                  <p className="text-sm text-red-500">
                    {passwordErrors.password_confirmation.message}
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsChangingPassword(false);
                    resetPasswordForm();
                  }}
                  disabled={isSubmittingPassword}
                >
                  Annuler
                </Button>
                <Button type="submit" disabled={isSubmittingPassword}>
                  {isSubmittingPassword ? (
                    <>
                      <Loader2 className="size-4 mr-2 animate-spin" />
                      Modification...
                    </>
                  ) : (
                    <>
                      <Save className="size-4 mr-2" />
                      Changer le mot de passe
                    </>
                  )}
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>

      {/* Statistics */}
      {user.stats && (
        <Card>
          <CardHeader>
            <CardTitle>Mes Statistiques</CardTitle>
            <CardDescription>Aperçu de votre activité</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 border rounded-lg">
                <p className="text-2xl font-bold text-blue-600">{user.stats.visits_count}</p>
                <p className="text-sm text-muted-foreground mt-1">Visites</p>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <p className="text-2xl font-bold text-green-600">{user.stats.reports_count}</p>
                <p className="text-sm text-muted-foreground mt-1">Rapports</p>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <p className="text-2xl font-bold text-purple-600">
                  {user.stats.follow_ups_count}
                </p>
                <p className="text-sm text-muted-foreground mt-1">Follow-ups</p>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <p className="text-2xl font-bold text-orange-600">
                  {user.stats.subordinates_count}
                </p>
                <p className="text-sm text-muted-foreground mt-1">Subordonnés</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
