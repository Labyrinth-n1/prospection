/**
 * Authentication Hooks
 * React Query hooks for authentication operations
 */

import { useMutation, UseMutationResult } from '@tanstack/react-query';
import { authService } from '@/infrastructure/api/services/auth.service';
import { tokenManager } from '@/infrastructure/auth/token-manager';
import {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  ForgotPasswordResponse,
  ResetPasswordRequest,
  ResetPasswordResponse,
  LogoutResponse,
} from '@/domain/types/auth.types';
import {
  MFASetupResponse,
  MFAEnableResponse,
  MFAChallengeResponse,
  MFAVerifyResponse,
} from '@/domain/types/mfa.types';
import { toast } from 'sonner';

/**
 * Hook for user login
 * @returns Mutation hook for login operation
 */
export const useLogin = (): UseMutationResult<LoginResponse, Error, LoginRequest> => {
  return useMutation({
    mutationFn: (credentials: LoginRequest) => authService.login(credentials),
    onSuccess: (data) => {
      // Store the access token
      tokenManager.setToken(data.access_token);
      
      // Don't show toast here if MFA is required
      if (!data.mfa_required) {
        toast.success('Login successful');
      }
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Login failed');
    },
  });
};

/**
 * Hook for user registration
 * @returns Mutation hook for registration operation
 */
export const useRegister = (): UseMutationResult<RegisterResponse, Error, RegisterRequest> => {
  return useMutation({
    mutationFn: (data: RegisterRequest) => authService.register(data),
    onSuccess: () => {
      toast.success('Registration successful! Please check your email to verify your account.');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Registration failed');
    },
  });
};

/**
 * Hook for user logout
 * @returns Mutation hook for logout operation
 */
export const useLogout = (): UseMutationResult<LogoutResponse, Error, void> => {
  return useMutation({
    mutationFn: () => authService.logout(),
    onSuccess: () => {
      // Clear the stored token
      tokenManager.clearToken();
      toast.success('Logged out successfully');
      // Redirect to login page
      window.location.href = '/login';
    },
    onError: (error: Error) => {
      // Even if logout fails on server, clear local token
      tokenManager.clearToken();
      toast.error(error.message || 'Logout failed');
      window.location.href = '/login';
    },
  });
};

/**
 * Hook for forgot password request
 * @returns Mutation hook for forgot password operation
 */
export const useForgotPassword = (): UseMutationResult<ForgotPasswordResponse, Error, string> => {
  return useMutation({
    mutationFn: (email: string) => authService.forgotPassword(email),
    onSuccess: () => {
      toast.success('Password reset link sent to your email');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to send password reset email');
    },
  });
};

/**
 * Hook for password reset
 * @returns Mutation hook for password reset operation
 */
export const useResetPassword = (): UseMutationResult<ResetPasswordResponse, Error, ResetPasswordRequest> => {
  return useMutation({
    mutationFn: (data: ResetPasswordRequest) => authService.resetPassword(data),
    onSuccess: () => {
      toast.success('Password reset successful! You can now login with your new password.');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Password reset failed');
    },
  });
};

/**
 * Hook for MFA setup (TOTP)
 * @returns Mutation hook for MFA setup operation
 */
export const useMFASetup = (): UseMutationResult<MFASetupResponse, Error, void> => {
  return useMutation({
    mutationFn: () => authService.setupMFA(),
    onSuccess: () => {
      toast.success('MFA setup initiated. Scan the QR code with your authenticator app.');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'MFA setup failed');
    },
  });
};

/**
 * Hook for enabling MFA
 * @returns Mutation hook for MFA enable operation
 */
export const useMFAEnable = (): UseMutationResult<MFAEnableResponse, Error, string> => {
  return useMutation({
    mutationFn: (code: string) => authService.enableMFA(code),
    onSuccess: () => {
      toast.success('MFA enabled successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to enable MFA');
    },
  });
};

/**
 * Hook for sending MFA challenge (SMS or Email)
 * @returns Mutation hook for MFA challenge operation
 */
export const useMFAChallenge = (): UseMutationResult<MFAChallengeResponse, Error, 'sms' | 'email'> => {
  return useMutation({
    mutationFn: (type: 'sms' | 'email') => authService.sendMFAChallenge(type),
    onSuccess: (_, type) => {
      toast.success(`Verification code sent via ${type}`);
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to send verification code');
    },
  });
};

/**
 * Hook for verifying MFA code
 * @returns Mutation hook for MFA verification operation
 */
export const useMFAVerify = (): UseMutationResult<
  MFAVerifyResponse,
  Error,
  { type: string; code: string }
> => {
  return useMutation({
    mutationFn: ({ type, code }: { type: string; code: string }) => authService.verifyMFA(type, code),
    onSuccess: (data) => {
      // Store the access token after successful MFA verification
      if (data.access_token) {
        tokenManager.setToken(data.access_token);
      }
      toast.success('MFA verification successful');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'MFA verification failed');
    },
  });
};
