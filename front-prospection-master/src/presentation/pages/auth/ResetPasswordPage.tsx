import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import { Lock, CheckCircle, ArrowLeft } from 'lucide-react'
import { resetPasswordSchema, type ResetPasswordFormData } from '@/domain/validation/auth.schema'
import { useResetPassword } from '@/presentation/hooks/use-auth'
import { AuthLayout } from '@/presentation/layouts/AuthLayout'
import { AuthFormContainer } from '@/presentation/components/auth/AuthFormContainer'
import { AuthInput } from '@/presentation/components/auth/AuthInput'
import { AuthButton } from '@/presentation/components/auth/AuthButton'
import { PasswordStrengthIndicator } from '@/presentation/components/auth/PasswordStrengthIndicator'
import { ErrorAlert } from '@/presentation/components/auth/ErrorAlert'

export const ResetPasswordPage = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const resetPasswordMutation = useResetPassword()
  const [resetSuccess, setResetSuccess] = useState(false)
  const [countdown, setCountdown] = useState(3)

  const token = searchParams.get('token') || ''
  const email = searchParams.get('email') || ''

  const {
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      token: '',
      email: '',
      password: '',
      password_confirmation: '',
    },
  })

  const password = watch('password')
  const passwordConfirmation = watch('password_confirmation')

  useEffect(() => {
    // Set token and email from URL params
    if (token) setValue('token', token)
    if (email) setValue('email', email)
  }, [token, email, setValue])

  useEffect(() => {
    // Countdown timer for redirect after success
    if (resetSuccess && countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1)
      }, 1000)
      return () => clearTimeout(timer)
    } else if (resetSuccess && countdown === 0) {
      navigate('/login')
    }
  }, [resetSuccess, countdown, navigate])

  const onSubmit = async (data: ResetPasswordFormData) => {
    try {
      await resetPasswordMutation.mutateAsync(data)
      setResetSuccess(true)
    } catch (error: any) {
      // Error handling is done in the hook with toast
      console.error('Reset password error:', error)
    }
  }

  // Success State
  if (resetSuccess) {
    return (
      <AuthLayout showFeatures={false}>
        <AuthFormContainer
          title="Réinitialisation Réussie !"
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
                Votre mot de passe a été réinitialisé avec succès.
              </p>
              <p className="text-base text-white/70">
                Vous pouvez maintenant vous connecter avec votre nouveau mot de passe.
              </p>
              <p className="text-sm text-white/60 pt-2">
                Redirection dans {countdown} seconde{countdown !== 1 ? 's' : ''}...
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

  // Invalid Token State
  if (!token || !email) {
    return (
      <AuthLayout showFeatures={false}>
        <AuthFormContainer
          title="Lien Invalide"
          subtitle=""
          maxWidth="28rem"
        >
          <div className="text-center space-y-6">
            {/* Error Icon */}
            <div className="flex justify-center">
              <div className="inline-flex h-24 w-24 items-center justify-center rounded-full bg-red-500/20 border-2 border-red-500">
                <svg 
                  className="h-12 w-12 text-red-400" 
                  fill="none" 
                  viewBox="0 0 24 24" 
                  stroke="currentColor"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth={2} 
                    d="M6 18L18 6M6 6l12 12" 
                  />
                </svg>
              </div>
            </div>

            {/* Error Message */}
            <div className="space-y-4">
              <p className="text-lg text-white/90">
                Ce lien de réinitialisation est invalide ou a expiré.
              </p>
              <p className="text-base text-white/70">
                Veuillez en demander un nouveau pour réinitialiser votre mot de passe.
              </p>
            </div>

            {/* Request New Link Button */}
            <div className="pt-4">
              <Link to="/forgot-password">
                <AuthButton variant="primary" fullWidth={true}>
                  Demander un nouveau lien
                </AuthButton>
              </Link>
            </div>
          </div>
        </AuthFormContainer>
      </AuthLayout>
    )
  }

  // Form State
  return (
    <AuthLayout showFeatures={false}>
      <AuthFormContainer
        title="Nouveau Mot de Passe"
        subtitle="Entrez votre nouveau mot de passe"
        maxWidth="32rem"
      >
        {/* Error Message */}
        {resetPasswordMutation.isError && (
          <div className="mb-6">
            <ErrorAlert
              message={resetPasswordMutation.error?.message || 'Erreur lors de la réinitialisation'}
              onDismiss={() => resetPasswordMutation.reset()}
            />
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
          {/* Hidden fields for token and email */}
          <input type="hidden" value={token} onChange={(e) => setValue('token', e.target.value)} />
          <input type="hidden" value={email} onChange={(e) => setValue('email', e.target.value)} />

          {/* Password Field */}
          <div className="space-y-3">
            <AuthInput
              type="password"
              placeholder="Nouveau mot de passe"
              icon={<Lock className="h-5 w-5" />}
              value={password}
              onChange={(value) => setValue('password', value)}
              error={errors.password?.message}
              autoComplete="new-password"
              name="password"
              id="password"
              aria-label="Nouveau mot de passe"
              aria-describedby="password-strength-indicator"
              disabled={isSubmitting || resetPasswordMutation.isPending}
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
            disabled={isSubmitting || resetPasswordMutation.isPending}
          />

          {/* Submit Button */}
          <AuthButton
            type="submit"
            variant="primary"
            loading={isSubmitting || resetPasswordMutation.isPending}
            disabled={isSubmitting || resetPasswordMutation.isPending}
            fullWidth={true}
          >
            Réinitialiser le mot de passe
          </AuthButton>

          {/* Back to Login Link */}
          <div className="text-center pt-4">
            <Link 
              to="/login" 
              className="inline-flex items-center gap-2 text-sm text-white/80 hover:text-white transition-colors duration-150 hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              Retour à la connexion
            </Link>
          </div>
        </form>
      </AuthFormContainer>
    </AuthLayout>
  )
}
