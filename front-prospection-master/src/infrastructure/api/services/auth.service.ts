/**
 * Authentication Service
 * Handles all authentication-related API calls
 */

import { apiClient } from '../client';
import {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  ForgotPasswordRequest,
  ForgotPasswordResponse,
  ResetPasswordRequest,
  ResetPasswordResponse,
  SocialAuthRequest,
  SocialAuthResponse,
  LogoutResponse,
} from '@/domain/types/auth.types';
import {
  MFASetupResponse,
  MFAEnableRequest,
  MFAEnableResponse,
  MFAChallengeRequest,
  MFAChallengeResponse,
  MFAVerifyRequest,
  MFAVerifyResponse,
} from '@/domain/types/mfa.types';

/**
 * AuthService
 * Service class for authentication operations
 */
class AuthService {
  /**
   * Register a new user
   * @param data - User registration data
   * @returns Promise with registration response
   */
  async register(data: RegisterRequest): Promise<RegisterResponse> {
    const response = await apiClient.post<RegisterResponse>('/auth/register', data);
    return response.data;
  }

  /**
   * Login with email and password
   * @param credentials - User login credentials
   * @returns Promise with login response including access token
   */
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const response = await apiClient.post<LoginResponse>('/auth/login', credentials);
    return response.data;
  }

  /**
   * Get current authenticated user
   * @returns Promise with current user data (UserDetailResource)
   */
  async getCurrentUser(): Promise<any> {
    const response = await apiClient.get('/auth/me');
    return response.data.data || response.data;
  }

  /**
   * Logout current user
   * @returns Promise with logout response
   */
  async logout(): Promise<LogoutResponse> {
    const response = await apiClient.post<LogoutResponse>('/auth/logout');
    return response.data;
  }

  /**
   * Request password reset email
   * @param email - User's email address
   * @returns Promise with forgot password response
   */
  async forgotPassword(email: string): Promise<ForgotPasswordResponse> {
    const data: ForgotPasswordRequest = { email };
    const response = await apiClient.post<ForgotPasswordResponse>('/auth/forgot-password', data);
    return response.data;
  }

  /**
   * Reset password with token
   * @param data - Reset password data including token
   * @returns Promise with reset password response
   */
  async resetPassword(data: ResetPasswordRequest): Promise<ResetPasswordResponse> {
    const response = await apiClient.post<ResetPasswordResponse>('/auth/reset-password', data);
    return response.data;
  }

  /**
   * Setup MFA (TOTP)
   * @returns Promise with MFA setup response including QR code
   */
  async setupMFA(): Promise<MFASetupResponse> {
    const response = await apiClient.post<MFASetupResponse>('/auth/mfa/setup');
    return response.data;
  }

  /**
   * Enable MFA with verification code
   * @param code - TOTP verification code
   * @returns Promise with MFA enable response
   */
  async enableMFA(code: string): Promise<MFAEnableResponse> {
    const data: MFAEnableRequest = { code };
    const response = await apiClient.post<MFAEnableResponse>('/auth/mfa/enable', data);
    return response.data;
  }

  /**
   * Send MFA challenge (SMS or Email)
   * @param type - Type of MFA challenge ('sms' | 'email')
   * @returns Promise with MFA challenge response
   */
  async sendMFAChallenge(type: 'sms' | 'email'): Promise<MFAChallengeResponse> {
    const data: MFAChallengeRequest = { type };
    const response = await apiClient.post<MFAChallengeResponse>('/auth/mfa/challenge', data);
    return response.data;
  }

  /**
   * Verify MFA code
   * @param type - Type of MFA ('totp' | 'sms' | 'email')
   * @param code - Verification code
   * @returns Promise with MFA verify response
   */
  async verifyMFA(type: string, code: string): Promise<MFAVerifyResponse> {
    const data: MFAVerifyRequest = { type: type as 'totp' | 'sms' | 'email', code };
    const response = await apiClient.post<MFAVerifyResponse>('/auth/mfa/verify', data);
    return response.data;
  }

  /**
   * Authenticate with social provider
   * @param provider - OAuth provider name (e.g., 'google', 'facebook')
   * @param token - OAuth token from provider
   * @returns Promise with social auth response
   */
  async socialAuth(provider: string, token: string): Promise<SocialAuthResponse> {
    const data: SocialAuthRequest = { token };
    const response = await apiClient.post<SocialAuthResponse>(`/auth/social/${provider}`, data);
    return response.data;
  }
}

/**
 * Singleton instance of AuthService
 */
export const authService = new AuthService();
