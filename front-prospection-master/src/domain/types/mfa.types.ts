/**
 * MFA Setup Response
 * Response when initiating TOTP setup
 */
export interface MFASetupResponse {
  secret: string
  otpauth_url: string
  qr_url: string
}

/**
 * MFA Enable Request
 * Request to enable MFA with verification code
 */
export interface MFAEnableRequest {
  code: string
}

/**
 * MFA Enable Response
 * Response after successfully enabling MFA
 */
export interface MFAEnableResponse {
  enabled: boolean
  backup_codes?: string[]
}

/**
 * MFA Challenge Type
 * Types of MFA challenges available
 */
export type MFAChallengeType = 'totp' | 'sms' | 'email'

/**
 * MFA Challenge Request
 * Request to send MFA challenge
 */
export interface MFAChallengeRequest {
  type: MFAChallengeType
}

/**
 * MFA Challenge Response
 * Response after sending MFA challenge
 */
export interface MFAChallengeResponse {
  sent: boolean
  type: MFAChallengeType
}

/**
 * MFA Verify Request
 * Request to verify MFA code
 */
export interface MFAVerifyRequest {
  type: MFAChallengeType
  code: string
}

/**
 * MFA Verify Response
 * Response after successful MFA verification
 */
export interface MFAVerifyResponse {
  verified: boolean
  access_token?: string
  token_type?: 'Bearer'
}

/**
 * MFA Disable Request
 * Request to disable MFA
 */
export interface MFADisableRequest {
  password: string
}

/**
 * MFA Disable Response
 * Response after disabling MFA
 */
export interface MFADisableResponse {
  disabled: boolean
}

/**
 * MFA Status
 * Current MFA status for a user
 */
export interface MFAStatus {
  enabled: boolean
  methods: MFAChallengeType[]
}
