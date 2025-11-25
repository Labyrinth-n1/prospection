import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router-dom'
import { Mail, CheckCircle2, ArrowLeft } from 'lucide-react'
import { forgotPasswordSchema, type ForgotPasswordFormData } from '@/domain/validation/auth.schema'
import { useForgotPassword } from '@/presentation/hooks/use-auth'
import { AuthLayout } from '@/presentation/layouts/AuthLayout'
import { AuthFormContainer } from '@/presentation/components/auth/AuthFormContainer'
import { AuthInput } from '@/presentation/components/auth/AuthInput'
import { AuthButton } from '@/presentation/components/auth/AuthButton'
import { ErrorAlert } from '@/presentation/components/auth/ErrorAlert'

export const ForgotPasswordPage = () => {
  const forgotPasswordMutation = useForgotPassword()
  const [emailSent, setEmailSent] = useState(false)
  const [submittedEmail, setSubmittedEmail] = useState('')

  const {
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  })

  const email = watch('email')

  const onSubmit = async (data: ForgotPasswordFormData) => {
    try {
      await forgotPasswordMutation.mutateAsync(data.email)
      setSubmittedEmail(data.email)
      setEmailSent(true)
    } catch (error: any) {
      // Error handling is done in the hook with toast
      console.error('Forgot password error:', error)
    }
  }

  // Success State
  if (emailSent) {
    return (
      <AuthLayout showFeatures={false}>
        <AuthFormContainer
          title="Email Envoyé !"
          subtitle=""
          maxWidth="28rem"
        >
          <div className="text-center space-y-6">
            {/* Animated Checkmark Icon */}
            <div className="flex justify-center mb-6">
              <div className="auth-success-checkmark inline-flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-green-400/30 to-green-600/30 backdrop-blur-sm border border-green-400/30">
                <CheckCircle2 className="h-12 w-12 text-green-400" />
              </div>
            </div>

            {/* Success Message */}
            <div className="space-y-4 text-white/90">
              <p className="text-base">
                Nous avons envoyé un lien de réinitialisation à
              </p>
              <p className="text-lg font-semibold text-white">
                {submittedEmail}
              </p>
              <p className="text-sm text-white/70 pt-2">
                Veuillez consulter votre boîte de réception et suivre les instructions pour réinitialiser votre mot de passe.
              </p>
              <p className="text-xs text-white/60 pt-2">
                Vous n'avez pas reçu l'email ? Vérifiez votre dossier spam ou réessayez.
              </p>
            </div>

            {/* Back to Login Button */}
            <div className="pt-4">
              <Link to="/login">
                <AuthButton
                  type="button"
                  variant="primary"
                  fullWidth={true}
                >
                  <ArrowLeft className="h-5 w-5" />
                  Retour à la connexion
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
        title="Mot de passe oublié ?"
        subtitle="Entrez votre email pour recevoir le lien de réinitialisation"
        maxWidth="28rem"
      >
        {/* Error Message */}
        {forgotPasswordMutation.isError && (
          <div className="mb-6">
            <ErrorAlert
              message={forgotPasswordMutation.error?.message || 'Erreur lors de l\'envoi de l\'email'}
              onDismiss={() => forgotPasswordMutation.reset()}
            />
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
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
            disabled={isSubmitting || forgotPasswordMutation.isPending}
          />

          {/* Submit Button */}
          <AuthButton
            type="submit"
            variant="primary"
            loading={isSubmitting || forgotPasswordMutation.isPending}
            disabled={isSubmitting || forgotPasswordMutation.isPending}
            fullWidth={true}
          >
            Envoyer le lien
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
