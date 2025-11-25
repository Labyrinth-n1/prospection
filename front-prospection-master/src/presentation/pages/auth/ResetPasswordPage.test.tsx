import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ResetPasswordPage } from './ResetPasswordPage';

// Mock the auth hooks
const mockNavigate = vi.fn();
const mockMutateAsync = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock('@/presentation/hooks/use-auth', () => ({
  useResetPassword: () => ({
    mutateAsync: mockMutateAsync,
    isPending: false,
    isError: false,
    error: null,
  }),
}));

// Test wrapper component
const TestWrapper = ({ 
  children, 
  initialEntries = ['/?token=valid-token&email=test@example.com'] 
}: { 
  children: React.ReactNode;
  initialEntries?: string[];
}) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return (
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={initialEntries}>
        {children}
      </MemoryRouter>
    </QueryClientProvider>
  );
};

describe('ResetPasswordPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  /**
   * Test: Page renders with valid token
   * Requirements: 7.1, 7.2
   */
  it('should render reset password form with valid token', () => {
    render(
      <TestWrapper>
        <ResetPasswordPage />
      </TestWrapper>
    );

    // Verify form elements are present
    expect(screen.getByPlaceholderText(/nouveau mot de passe/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/confirmer le mot de passe/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /réinitialiser le mot de passe/i })).toBeInTheDocument();
  });

  /**
   * Test: Form submission with matching passwords
   * Requirements: 7.1, 7.2, 7.3, 7.4
   */
  it('should submit form with valid matching passwords', async () => {
    const user = userEvent.setup();
    
    // Mock successful password reset
    mockMutateAsync.mockResolvedValue({ success: true });

    render(
      <TestWrapper>
        <ResetPasswordPage />
      </TestWrapper>
    );

    // Find form fields
    const passwordInput = screen.getByPlaceholderText('Nouveau mot de passe');
    const confirmPasswordInput = screen.getByPlaceholderText('Confirmer le mot de passe');
    const submitButton = screen.getByRole('button', { name: /réinitialiser le mot de passe/i });

    // Enter valid matching passwords
    await user.type(passwordInput, 'ValidPassword123!');
    await user.type(confirmPasswordInput, 'ValidPassword123!');

    // Submit form
    await user.click(submitButton);

    // Wait for async operations
    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalled();
    });
  });

  /**
   * Test: Invalid token error handling
   * Requirements: 7.5
   */
  it('should display error message for invalid or expired token', () => {
    render(
      <TestWrapper initialEntries={['/?token=&email=']}>
        <ResetPasswordPage />
      </TestWrapper>
    );

    // Verify error message is displayed
    expect(screen.getByText(/lien invalide/i)).toBeInTheDocument();
    expect(screen.getByText(/ce lien de réinitialisation est invalide ou a expiré/i)).toBeInTheDocument();

    // Verify link to request new reset
    const requestNewLink = screen.getByRole('button', { name: /demander un nouveau lien/i });
    expect(requestNewLink).toBeInTheDocument();
    expect(requestNewLink.closest('a')).toHaveAttribute('href', '/forgot-password');
  });

  /**
   * Test: Password strength indicator
   * Requirements: 7.1, 7.2
   */
  it('should display password strength indicator when typing password', async () => {
    const user = userEvent.setup();

    render(
      <TestWrapper>
        <ResetPasswordPage />
      </TestWrapper>
    );

    const passwordInput = screen.getByPlaceholderText('Nouveau mot de passe');

    // Type a password
    await user.type(passwordInput, 'weak');

    // Verify password strength indicator appears
    await waitFor(() => {
      expect(screen.getByText(/password strength/i)).toBeInTheDocument();
    });
  });

  /**
   * Test: Back to login link
   * Requirements: 7.1
   */
  it('should have link to return to login page', () => {
    render(
      <TestWrapper>
        <ResetPasswordPage />
      </TestWrapper>
    );

    // Find and verify back to login link
    const backToLoginLink = screen.getByText(/retour à la connexion/i);
    expect(backToLoginLink).toBeInTheDocument();
    expect(backToLoginLink).toHaveAttribute('href', '/login');
  });

  /**
   * Test: Form has password inputs
   * Requirements: 7.1, 7.2
   */
  it('should have password and confirmation inputs', () => {
    render(
      <TestWrapper>
        <ResetPasswordPage />
      </TestWrapper>
    );

    const passwordInput = screen.getByPlaceholderText('Nouveau mot de passe');
    const confirmPasswordInput = screen.getByPlaceholderText('Confirmer le mot de passe');

    expect(passwordInput).toBeInTheDocument();
    expect(passwordInput).toHaveAttribute('type', 'password');
    expect(confirmPasswordInput).toBeInTheDocument();
    expect(confirmPasswordInput).toHaveAttribute('type', 'password');
  });
});
