import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ForgotPasswordPage } from './ForgotPasswordPage';

// Mock the auth hooks
const mockMutateAsync = vi.fn();

vi.mock('@/presentation/hooks/use-auth', () => ({
  useForgotPassword: () => ({
    mutateAsync: mockMutateAsync,
    isPending: false,
    isError: false,
    error: null,
  }),
}));

// Test wrapper component
const TestWrapper = ({ children }: { children: React.ReactNode }) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        {children}
      </BrowserRouter>
    </QueryClientProvider>
  );
};

describe('ForgotPasswordPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  /**
   * Test: Email submission
   * Requirements: 6.1, 6.2
   */
  it('should submit email and show success state', async () => {
    const user = userEvent.setup();
    const testEmail = 'test@example.com';
    
    // Mock successful email submission
    mockMutateAsync.mockResolvedValue(undefined);

    render(
      <TestWrapper>
        <ForgotPasswordPage />
      </TestWrapper>
    );

    // Verify form is displayed
    expect(screen.getByText(/mot de passe oublié/i)).toBeInTheDocument();

    // Find and fill email input
    const emailInput = screen.getByPlaceholderText('Email');
    const submitButton = screen.getByRole('button', { name: /envoyer le lien/i });

    // Enter email
    await user.type(emailInput, testEmail);

    // Submit form
    await user.click(submitButton);

    // Wait for async operations
    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalledWith(testEmail);
    });

    // Verify success state is shown
    await waitFor(() => {
      expect(screen.getByText(/email envoyé/i)).toBeInTheDocument();
    });
  });

  /**
   * Test: Success state display
   * Requirements: 6.3, 6.4, 6.5
   */
  it('should display success message with submitted email', async () => {
    const user = userEvent.setup();
    const testEmail = 'user@example.com';
    
    mockMutateAsync.mockResolvedValue(undefined);

    render(
      <TestWrapper>
        <ForgotPasswordPage />
      </TestWrapper>
    );

    // Submit email
    const emailInput = screen.getByPlaceholderText('Email');
    const submitButton = screen.getByRole('button', { name: /envoyer le lien/i });

    await user.type(emailInput, testEmail);
    await user.click(submitButton);

    // Wait for success state
    await waitFor(() => {
      expect(screen.getByText(/email envoyé/i)).toBeInTheDocument();
    });

    // Verify submitted email is displayed
    expect(screen.getByText(testEmail)).toBeInTheDocument();

    // Verify success message content
    expect(screen.getByText(/nous avons envoyé un lien de réinitialisation/i)).toBeInTheDocument();
    expect(screen.getByText(/veuillez consulter votre boîte de réception/i)).toBeInTheDocument();
  });

  /**
   * Test: Animated checkmark icon in success state
   * Requirements: 6.4
   */
  it('should display animated checkmark icon in success state', async () => {
    const user = userEvent.setup();
    
    mockMutateAsync.mockResolvedValue(undefined);

    render(
      <TestWrapper>
        <ForgotPasswordPage />
      </TestWrapper>
    );

    // Submit email
    const emailInput = screen.getByPlaceholderText('Email');
    const submitButton = screen.getByRole('button', { name: /envoyer le lien/i });

    await user.type(emailInput, 'test@example.com');
    await user.click(submitButton);

    // Wait for success state
    await waitFor(() => {
      expect(screen.getByText(/email envoyé/i)).toBeInTheDocument();
    });

    // Verify checkmark icon container with animation class exists
    const successContainer = document.querySelector('.auth-success-checkmark');
    expect(successContainer).toBeInTheDocument();
  });

  /**
   * Test: Navigation back to login
   * Requirements: 6.5
   */
  it('should have back to login button in success state', async () => {
    const user = userEvent.setup();
    
    mockMutateAsync.mockResolvedValue(undefined);

    render(
      <TestWrapper>
        <ForgotPasswordPage />
      </TestWrapper>
    );

    // Submit email
    const emailInput = screen.getByPlaceholderText('Email');
    const submitButton = screen.getByRole('button', { name: /envoyer le lien/i });

    await user.type(emailInput, 'test@example.com');
    await user.click(submitButton);

    // Wait for success state
    await waitFor(() => {
      expect(screen.getByText(/email envoyé/i)).toBeInTheDocument();
    });

    // Verify back to login button exists and has correct link
    const backToLoginButton = screen.getByRole('link', { name: /retour à la connexion/i });
    expect(backToLoginButton).toBeInTheDocument();
    expect(backToLoginButton).toHaveAttribute('href', '/login');
  });

  /**
   * Test: Back to login link in form state
   * Requirements: 6.5
   */
  it('should have back to login link in form state', () => {
    render(
      <TestWrapper>
        <ForgotPasswordPage />
      </TestWrapper>
    );

    // Find back to login link
    const backToLoginLink = screen.getByRole('link', { name: /retour à la connexion/i });
    expect(backToLoginLink).toBeInTheDocument();
    expect(backToLoginLink).toHaveAttribute('href', '/login');
  });

  /**
   * Test: Form validation for empty email
   * Requirements: 6.1, 6.2
   */
  it('should display validation error for empty email', async () => {
    const user = userEvent.setup();

    render(
      <TestWrapper>
        <ForgotPasswordPage />
      </TestWrapper>
    );

    const submitButton = screen.getByRole('button', { name: /envoyer le lien/i });

    // Submit empty form
    await user.click(submitButton);

    // Wait for validation error
    await waitFor(() => {
      const alerts = screen.getAllByRole('alert');
      expect(alerts.length).toBeGreaterThan(0);
    });
  });

  /**
   * Test: Form validation for invalid email format
   * Requirements: 6.1, 6.2
   */
  it('should display validation error for invalid email format', async () => {
    const user = userEvent.setup();

    render(
      <TestWrapper>
        <ForgotPasswordPage />
      </TestWrapper>
    );

    const emailInput = screen.getByPlaceholderText('Email');
    const submitButton = screen.getByRole('button', { name: /envoyer le lien/i });

    // Enter invalid email
    await user.type(emailInput, 'invalid-email');
    await user.click(submitButton);

    // Wait for validation error
    await waitFor(() => {
      const alerts = screen.getAllByRole('alert');
      expect(alerts.length).toBeGreaterThan(0);
    });
  });

  /**
   * Test: Loading state during submission
   * Requirements: 6.1, 6.2
   */
  it('should show loading state during form submission', async () => {
    const user = userEvent.setup();
    
    // Mock pending submission
    let resolveSubmit: any;
    const submitPromise = new Promise((resolve) => {
      resolveSubmit = resolve;
    });
    mockMutateAsync.mockReturnValue(submitPromise);

    render(
      <TestWrapper>
        <ForgotPasswordPage />
      </TestWrapper>
    );

    // Fill and submit form
    const emailInput = screen.getByPlaceholderText('Email');
    const submitButton = screen.getByRole('button', { name: /envoyer le lien/i });

    await user.type(emailInput, 'test@example.com');
    await user.click(submitButton);

    // Verify button is disabled during submission
    await waitFor(() => {
      expect(submitButton).toBeDisabled();
    });

    // Verify input is disabled during submission
    expect(emailInput).toBeDisabled();

    // Resolve the submission
    resolveSubmit(undefined);
  });

  /**
   * Test: Error handling for API errors
   * Requirements: 6.1, 6.2
   */
  it('should handle API errors gracefully', async () => {
    const user = userEvent.setup();
    
    // Mock failed submission
    const errorMessage = 'Network error';
    mockMutateAsync.mockRejectedValue(new Error(errorMessage));

    render(
      <TestWrapper>
        <ForgotPasswordPage />
      </TestWrapper>
    );

    // Fill and submit form
    const emailInput = screen.getByPlaceholderText('Email');
    const submitButton = screen.getByRole('button', { name: /envoyer le lien/i });

    await user.type(emailInput, 'test@example.com');
    await user.click(submitButton);

    // Verify form submission was attempted
    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalled();
    });

    // Error is logged to console but form remains visible
    expect(screen.getByText(/mot de passe oublié/i)).toBeInTheDocument();
  });

  /**
   * Test: Link hover animations
   * Requirements: 6.5
   */
  it('should have proper styling for back to login link with hover effects', () => {
    render(
      <TestWrapper>
        <ForgotPasswordPage />
      </TestWrapper>
    );

    // Check back to login link has hover classes
    const backToLoginLink = screen.getByRole('link', { name: /retour à la connexion/i });
    expect(backToLoginLink.className).toContain('hover:text-white');
    expect(backToLoginLink.className).toContain('transition-colors');
  });
});
