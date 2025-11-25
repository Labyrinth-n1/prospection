import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate, Link } from 'react-router-dom'
import { Mail, Lock } from 'lucide-react'
import { loginSchema, type LoginFormData } from '@/domain/validation/auth.schema'
import { useLogin } from '@/presentation/hooks/use-auth'
import { useAuth } from '@/infrastructure/auth/AuthContext'
import { MFAChallengeModal } from '../../components/auth/MFAChallengeModal'
import { AuthLayout } from '../../layouts/AuthLayout'
import { AuthFormContainer } from '../../components/auth/AuthFormContainer'
import { AuthInput } from '../../components/auth/AuthInput'
import { AuthButton } from '../../components/auth/AuthButton'
import { ErrorAlert } from '../../components/auth/ErrorAlert'

export const LoginPage = () => {
  const navigate = useNavigate()
  const { refreshUser } = useAuth()
  const loginMutation = useLogin()
  const [showMFAModal, setShowMFAModal] = useState(false)
  const [mfaRequired, setMfaRequired] = useState(false)

  const {
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  })

  const email = watch('email')
  const password = watch('password')

  const onSubmit = async (data: LoginFormData) => {
    try {
      const response = await loginMutation.mutateAsync(data)
      
      if (response.mfa_required) {
        setMfaRequired(true)
        setShowMFAModal(true)
      } else {
        await refreshUser()
        navigate('/dashboard')
      }
    } catch (error: any) {
      console.error('Login error:', error)
    }
  }

  const handleMFASuccess = async () => {
    setShowMFAModal(false)
    await refreshUser()
    navigate('/dashboard')
  }

  const handleMFACancel = () => {
    setShowMFAModal(false)
    setMfaRequired(false)
  }

  return (
    <AuthLayout showFeatures={true}>
      <AuthFormContainer
        title="Se connecter"
        subtitle="Accédez à votre compte LeadPath"
        maxWidth="28rem"
      >
        {/* Error Message */}
        {loginMutation.isError && (
          <ErrorAlert
            message={loginMutation.error?.message || 'Erreur de connexion'}
            onDismiss={() => loginMutation.reset()}
          />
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
            disabled={isSubmitting || loginMutation.isPending}
          />

          {/* Password Field */}
          <AuthInput
            type="password"
            placeholder="Mot de passe"
            icon={<Lock className="h-5 w-5" />}
            value={password}
            onChange={(value) => setValue('password', value)}
            error={errors.password?.message}
            autoComplete="current-password"
            name="password"
            id="password"
            aria-label="Mot de passe"
            disabled={isSubmitting || loginMutation.isPending}
          />

          {/* Forgot Password Link */}
          <div className="text-right">
            <Link 
              to="/forgot-password" 
              className="text-sm text-white/80 hover:text-white transition-colors duration-150 hover:underline"
            >
              Mot de passe oublié ?
            </Link>
          </div>

          {/* Submit Button */}
          <AuthButton
            type="submit"
            variant="primary"
            loading={isSubmitting || loginMutation.isPending}
            disabled={isSubmitting || loginMutation.isPending}
            fullWidth={true}
          >
            Connexion
          </AuthButton>

          {/* Register Link */}
          <div className="text-center text-sm text-white/80">
            <span>Pas encore de compte ? </span>
            <Link 
              to="/register" 
              className="text-white hover:text-white/90 transition-colors duration-150 hover:underline font-semibold"
            >
              S'inscrire
            </Link>
          </div>
        </form>
      </AuthFormContainer>

      {/* MFA Challenge Modal */}
      {showMFAModal && mfaRequired && (
        <MFAChallengeModal
          isOpen={showMFAModal}
          onSuccess={handleMFASuccess}
          onCancel={handleMFACancel}
        />
      )}
    </AuthLayout>
  )
}
