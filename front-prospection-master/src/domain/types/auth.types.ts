import { User } from '../entities/user.entity'

/**
 * Login Request
 * Credentials for password grant authentication
 */
export interface LoginRequest {
  email: string
  password: string
  scope?: string | null
}

/**
 * Login Response
 * OAuth2 Bearer token response with user information
 */
export interface LoginResponse {
  access_token: string
  token_type: 'Bearer'
  expires_in: number
  user: {
    id: string
    name: string
    email: string
    roles: string
  }
  mfa_required?: boolean
}

/**
 * Register Request
 * User registration data
 */
export interface RegisterRequest {
  name: string
  email: string
  password: string
}

/**
 * Register Response
 * Response after successful registration
 */
export interface RegisterResponse {
  user: User
  verification_sent: boolean
}

/**
 * Forgot Password Request
 * Request to send password reset link
 */
export interface ForgotPasswordRequest {
  email: string
}

/**
 * Forgot Password Response
 * Response after requesting password reset
 */
export interface ForgotPasswordResponse {
  status: 'sent'
}

/**
 * Reset Password Request
 * Data required to reset password with token
 */
export interface ResetPasswordRequest {
  token: string
  email: string
  password: string
}

/**
 * Reset Password Response
 * Response after successful password reset
 */
export interface ResetPasswordResponse {
  status: 'ok'
}

/**
 * Email Verification Response
 * Response after email verification
 */
export interface EmailVerificationResponse {
  verified: boolean
  already?: boolean
}

/**
 * Resend Verification Response
 * Response after resending verification email
 */
export interface ResendVerificationResponse {
  status: 'sent' | 'already-verified'
}

/**
 * Social Auth Request
 * Request for social authentication with provider token
 */
export interface SocialAuthRequest {
  token: string
}

/**
 * Social Auth Response
 * Response after successful social authentication
 */
export interface SocialAuthResponse {
  user: User
  access_token: string
  token_type: 'Bearer'
}

/**
 * Logout Response
 * Response after successful logout
 */
export interface LogoutResponse {
  message: 'ok'
}
