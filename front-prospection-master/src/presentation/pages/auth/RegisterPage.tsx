import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router-dom'
import { Mail, Lock, User, CheckCircle } from 'lucide-react'
import { registerSchema, type RegisterFormData } from '@/domain/validation/auth.schema'
import { useRegister } from '@/presentation/hooks/use-auth'
import { AuthLayout } from '@/presentation/layouts/AuthLayout'
import { AuthFormContainer } from '@/presentation/components/auth/AuthFormContainer'
import { AuthInput } from '@/presentation/components/auth/AuthInput'
import { AuthButton } from '@/presentation/components/auth/AuthButton'
import { PasswordStrengthIndicator } from '@/presentation/components/auth/PasswordStrengthIndicator'
import { ErrorAlert } from '@/presentation/components/auth/ErrorAlert'

export const RegisterPage = () => {
  const registerMutation = useRegister()
  const [registrationSuccess, setRegistrationSuccess] = useState(false)

  const {
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      password_confirmation: '',
    },
  })

  const name = watch('name')
  const email = watch('email')
  const password = watch('password')
  const passwordConfirmation = watch('password_confirmation')

  const onSubmit = async (data: RegisterFormData) => {
    try {
      await registerMutation.mutateAsync(data)
      setRegistrationSuccess(true)
    } catch (error: any) {
      console.error('Registration error:', error)
    }
  }

  // Success State
  if (registrationSuccess) {
    return (
      <AuthLayout showFeatures={false}>
        <AuthFormContainer
          title="Inscription Réussie !"
          subtitle=""
          maxWidth="32rem"
        >
          <div className="text-center space-y-6">
            {/* Animated Checkmark */}
            <div className="flex justify-center">
              <div className="auth-success-checkmark inline-flex h-24 w-24 items-center justify-center rounded-full bg-green-500/20 border-2 border-green-500">
                <CheckCircle className="h-12 w-12 text-green-400" />
              </div>
            </div>

            {/* Success Message */}
            <div className="space-y-4">
              <p className="text-lg text-white/90">
                Un email de vérification a été envoyé à votre adresse email.
              </p>
              <p className="text-base text-white/70">
                Veuillez consulter votre boîte de réception et cliquer sur le lien pour activer votre compte.
              </p>
            </div>

            {/* Go to Login Button */}
            <div className="pt-4">
              <Link to="/login">
                <AuthButton variant="primary" fullWidth={true}>
                  Aller à la connexion
                </AuthButton>
              </Link>
            </div>
          </div>
        </AuthFormContainer>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout showFeatures={true}>
      <AuthFormContainer
        title="Créer un Compte"
        subtitle="Commencez votre essai gratuit aujourd'hui"
        maxWidth="32rem"
      >
        {/* Error Message */}
        {registerMutation.isError && (
          <ErrorAlert
            message={registerMutation.error?.message || 'Erreur lors de l\'inscription'}
            onDismiss={() => registerMutation.reset()}
          />
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
          {/* Name Field */}
          <AuthInput
            type="text"
            placeholder="Nom complet"
            icon={<User className="h-5 w-5" />}
            value={name}
            onChange={(value) => setValue('name', value)}
            error={errors.name?.message}
            autoComplete="name"
            name="name"
            id="name"
            aria-label="Nom complet"
            disabled={isSubmitting || registerMutation.isPending}
          />

          {/* Email Field */}
          <AuthInput
            type="email"
            placeholder="Email"
            icon={<Mail className="h-5 w-5" />}
            value={email}
            onChange={(value) => setValue('email', value)}
            error={errors.email?.message}
            autoComplete="email"
            name="email"
            id="email"
            aria-label="Adresse email"
            disabled={isSubmitting || registerMutation.isPending}
          />

          {/* Password Field */}
          <div className="space-y-3">
            <AuthInput
              type="password"
              placeholder="Mot de passe"
              icon={<Lock className="h-5 w-5" />}
              value={password}
              onChange={(value) => setValue('password', value)}
              error={errors.password?.message}
              autoComplete="new-password"
              name="password"
              id="password"
              aria-label="Mot de passe"
              aria-describedby="password-strength-indicator"
              disabled={isSubmitting || registerMutation.isPending}
            />
            
            {/* Password Strength Indicator */}
            <div id="password-strength-indicator">
              <PasswordStrengthIndicator 
                password={password}
                showRequirements={true}
              />
            </div>
          </div>

          {/* Password Confirmation Field */}
          <AuthInput
            type="password"
            placeholder="Confirmer le mot de passe"
            icon={<Lock className="h-5 w-5" />}
            value={passwordConfirmation}
            onChange={(value) => setValue('password_confirmation', value)}
            error={errors.password_confirmation?.message}
            autoComplete="new-password"
            name="password_confirmation"
            id="password_confirmation"
            aria-label="Confirmer le mot de passe"
            disabled={isSubmitting || registerMutation.isPending}
          />

          {/* Submit Button */}
          <AuthButton
            type="submit"
            variant="primary"
            loading={isSubmitting || registerMutation.isPending}
            disabled={isSubmitting || registerMutation.isPending}
            fullWidth={true}
          >
            Créer mon compte
          </AuthButton>

          {/* Login Link */}
          <div className="text-center text-sm text-white/80">
            <span>Déjà inscrit ? </span>
            <Link 
              to="/login" 
              className="text-white hover:text-white/90 transition-colors duration-150 hover:underline font-semibold"
            >
              Se connecter
            </Link>
          </div>
        </form>
      </AuthFormContainer>
    </AuthLayout>
  )
}
