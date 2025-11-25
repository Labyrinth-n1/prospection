import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMFAVerify, useMFAChallenge } from '@/presentation/hooks/use-auth'

interface MFAChallengeModalProps {
  isOpen: boolean
  onSuccess: () => void
  onCancel: () => void
}

const mfaVerifySchema = z.object({
  code: z
    .string()
    .min(1, 'Verification code is required')
    .regex(/^\d{6}$/, 'Verification code must be 6 digits'),
})

type MFAVerifyFormData = z.infer<typeof mfaVerifySchema>

export const MFAChallengeModal = ({ isOpen, onSuccess, onCancel }: MFAChallengeModalProps) => {
  const mfaVerifyMutation = useMFAVerify()
  const mfaChallengeMutation = useMFAChallenge()
  const [selectedMethod, setSelectedMethod] = useState<'totp' | 'sms' | 'email'>('totp')
  const [challengeSent, setChallengeSent] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<MFAVerifyFormData>({
    resolver: zodResolver(mfaVerifySchema),
    defaultValues: {
      code: '',
    },
  })

  const handleSendChallenge = async (method: 'sms' | 'email') => {
    try {
      await mfaChallengeMutation.mutateAsync(method)
      setSelectedMethod(method)
      setChallengeSent(true)
      reset()
    } catch (error) {
      console.error('MFA challenge error:', error)
    }
  }

  const onSubmit = async (data: MFAVerifyFormData) => {
    try {
      await mfaVerifyMutation.mutateAsync({
        type: selectedMethod,
        code: data.code,
      })
      onSuccess()
    } catch (error) {
      console.error('MFA verify error:', error)
    }
  }

  const handleMethodChange = (method: 'totp' | 'sms' | 'email') => {
    setSelectedMethod(method)
    setChallengeSent(false)
    reset()
  }

  if (!isOpen) return null

  return (
    <div className="modal fade show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Two-Factor Authentication</h5>
            <button
              type="button"
              className="btn-close"
              onClick={onCancel}
              aria-label="Close"
            ></button>
          </div>

          <div className="modal-body">
            <div className="text-center mb-5">
              <p className="text-gray-600">
                Please verify your identity using one of the following methods:
              </p>
            </div>

            {/* Method Selection */}
            <div className="mb-5">
              <div className="btn-group w-100" role="group">
                <button
                  type="button"
                  className={`btn ${selectedMethod === 'totp' ? 'btn-primary' : 'btn-light'}`}
                  onClick={() => handleMethodChange('totp')}
                >
                  Authenticator App
                </button>
                <button
                  type="button"
                  className={`btn ${selectedMethod === 'sms' ? 'btn-primary' : 'btn-light'}`}
                  onClick={() => handleMethodChange('sms')}
                >
                  SMS
                </button>
                <button
                  type="button"
                  className={`btn ${selectedMethod === 'email' ? 'btn-primary' : 'btn-light'}`}
                  onClick={() => handleMethodChange('email')}
                >
                  Email
                </button>
              </div>
            </div>

            {/* Send Challenge Button for SMS/Email */}
            {(selectedMethod === 'sms' || selectedMethod === 'email') && !challengeSent && (
              <div className="text-center mb-5">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => handleSendChallenge(selectedMethod)}
                  disabled={mfaChallengeMutation.isPending}
                >
                  {mfaChallengeMutation.isPending ? (
                    <span className="indicator-progress" style={{ display: 'block' }}>
                      Sending...
                      <span className="spinner-border spinner-border-sm align-middle ms-2"></span>
                    </span>
                  ) : (
                    `Send Code via ${selectedMethod === 'sms' ? 'SMS' : 'Email'}`
                  )}
                </button>
              </div>
            )}

            {/* Verification Form */}
            {(selectedMethod === 'totp' || challengeSent) && (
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
                    autoFocus
                  />
                  {errors.code && (
                    <div className="fv-plugins-message-container">
                      <div className="fv-help-block">
                        <span role="alert">{errors.code.message}</span>
                      </div>
                    </div>
                  )}
                  <div className="text-muted fs-7 mt-2">
                    {selectedMethod === 'totp' && 'Enter the 6-digit code from your authenticator app'}
                    {selectedMethod === 'sms' && 'Enter the 6-digit code sent to your phone'}
                    {selectedMethod === 'email' && 'Enter the 6-digit code sent to your email'}
                  </div>
                </div>

                {/* Resend Challenge for SMS/Email */}
                {(selectedMethod === 'sms' || selectedMethod === 'email') && challengeSent && (
                  <div className="text-center mb-5">
                    <button
                      type="button"
                      className="btn btn-link"
                      onClick={() => handleSendChallenge(selectedMethod)}
                      disabled={mfaChallengeMutation.isPending}
                    >
                      Resend Code
                    </button>
                  </div>
                )}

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
                    disabled={isSubmitting || mfaVerifyMutation.isPending}
                  >
                    {isSubmitting || mfaVerifyMutation.isPending ? (
                      <span className="indicator-progress" style={{ display: 'block' }}>
                        Verifying...
                        <span className="spinner-border spinner-border-sm align-middle ms-2"></span>
                      </span>
                    ) : (
                      'Verify'
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
