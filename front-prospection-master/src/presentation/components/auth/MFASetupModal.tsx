import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMFASetup, useMFAEnable } from '@/presentation/hooks/use-auth'

interface MFASetupModalProps {
  isOpen: boolean
  onSuccess: () => void
  onCancel: () => void
}

const mfaCodeSchema = z.object({
  code: z
    .string()
    .min(1, 'Verification code is required')
    .regex(/^\d{6}$/, 'Verification code must be 6 digits'),
})

type MFACodeFormData = z.infer<typeof mfaCodeSchema>

export const MFASetupModal = ({ isOpen, onSuccess, onCancel }: MFASetupModalProps) => {
  const mfaSetupMutation = useMFASetup()
  const mfaEnableMutation = useMFAEnable()
  const [setupData, setSetupData] = useState<{
    secret: string
    otpauth_url: string
    qr_url: string
  } | null>(null)
  const [step, setStep] = useState<'setup' | 'verify'>('setup')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<MFACodeFormData>({
    resolver: zodResolver(mfaCodeSchema),
    defaultValues: {
      code: '',
    },
  })

  const handleSetup = async () => {
    try {
      const data = await mfaSetupMutation.mutateAsync()
      setSetupData(data)
      setStep('verify')
    } catch (error) {
      console.error('MFA setup error:', error)
    }
  }

  const onSubmit = async (data: MFACodeFormData) => {
    try {
      await mfaEnableMutation.mutateAsync(data.code)
      onSuccess()
    } catch (error) {
      console.error('MFA enable error:', error)
    }
  }

  if (!isOpen) return null

  return (
    <div className="modal fade show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">
              {step === 'setup' ? 'Setup Two-Factor Authentication' : 'Verify Setup'}
            </h5>
            <button
              type="button"
              className="btn-close"
              onClick={onCancel}
              aria-label="Close"
            ></button>
          </div>

          {step === 'setup' && (
            <div className="modal-body">
              <div className="text-center mb-5">
                <p className="text-gray-600 mb-5">
                  Two-factor authentication adds an extra layer of security to your account.
                  You'll need to enter a code from your authenticator app each time you log in.
                </p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleSetup}
                  disabled={mfaSetupMutation.isPending}
                >
                  {mfaSetupMutation.isPending ? (
                    <span className="indicator-progress" style={{ display: 'block' }}>
                      Please wait...
                      <span className="spinner-border spinner-border-sm align-middle ms-2"></span>
                    </span>
                  ) : (
                    'Start Setup'
                  )}
                </button>
              </div>
            </div>
          )}

          {step === 'verify' && setupData && (
            <div className="modal-body">
              <div className="text-center mb-5">
                <p className="text-gray-600 mb-5">
                  Scan this QR code with your authenticator app (Google Authenticator, Authy, etc.)
                </p>
                <div className="mb-5">
                  <img
                    src={setupData.qr_url}
                    alt="QR Code"
                    className="img-fluid"
                    style={{ maxWidth: '250px' }}
                  />
                </div>
                <div className="alert alert-info">
                  <strong>Manual Entry:</strong>
                  <div className="mt-2">
                    <code className="text-dark">{setupData.secret}</code>
                  </div>
                </div>
              </div>

              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="fv-row mb-5">
                  <label className="form-label fw-bolder text-gray-900">
                    Enter Verification Code
                  </label>
                  <input
                    type="text"
                    placeholder="000000"
                    maxLength={6}
                    className={`form-control form-control-lg text-center ${errors.code ? 'is-invalid' : ''}`}
                    {...register('code')}
                  />
                  {errors.code && (
                    <div className="fv-plugins-message-container">
                      <div className="fv-help-block">
                        <span role="alert">{errors.code.message}</span>
                      </div>
                    </div>
                  )}
                  <div className="text-muted fs-7 mt-2">
                    Enter the 6-digit code from your authenticator app
                  </div>
                </div>

                <div className="d-flex justify-content-end gap-3">
                  <button
                    type="button"
                    className="btn btn-light"
                    onClick={onCancel}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={isSubmitting || mfaEnableMutation.isPending}
                  >
                    {isSubmitting || mfaEnableMutation.isPending ? (
                      <span className="indicator-progress" style={{ display: 'block' }}>
                        Verifying...
                        <span className="spinner-border spinner-border-sm align-middle ms-2"></span>
                      </span>
                    ) : (
                      'Verify & Enable'
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
