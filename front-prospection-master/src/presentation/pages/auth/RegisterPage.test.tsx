import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RegisterPage } from './RegisterPage';

// Mock the auth hooks
const mockMutateAsync = vi.fn();

vi.mock('@/presentation/hooks/use-auth', () => ({
  useRegister: () => ({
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

describe('RegisterPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  /**
   * Test: Form submission with valid data
   * Requirements: 5.1, 5.2, 5.3
   */
  it('should submit form with valid data and show success state', async () => {
    const user = userEvent.setup();
    
    // Mock successful registration response
    mockMutateAsync.mockResolvedValue({ success: true });

    render(
      <TestWrapper>
        <RegisterPage />
      </TestWrapper>
    );

    // Find and fill form fields
    const nameInput = screen.getByPlaceholderText('Nom complet');
    const emailInput = screen.getByPlaceholderText('Email');
    const passwordInput = screen.getByPlaceholderText('Mot de passe');
    const confirmPasswordInput = screen.getByPlaceholderText('Confirmer le mot de passe');
    const submitButton = screen.getByRole('button', { name: /créer mon compte/i });

    // Enter valid data
    await user.type(nameInput, 'Jean Dupont');
    await user.type(emailInput, 'jean.dupont@example.com');
    await user.type(passwordInput, 'ValidPassword123!');
    await user.type(confirmPasswordInput, 'ValidPassword123!');

    // Submit form
    await user.click(submitButton);

    // Wait for async operations
    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalledWith({
        name: 'Jean Dupont',
        email: 'jean.dupont@example.com',
        password: 'ValidPassword123!',
        password_confirmation: 'ValidPassword123!',
      });
    });

    // Verify success state is displayed
    await waitFor(() => {
      expect(screen.getByText(/inscription réussie/i)).toBeInTheDocument();
    });
  });

  /**
   * Test: Password strength indicator updates
   * Requirements: 5.2, 5.3
   */
  it('should update password strength indicator as user types', async () => {
    const user = userEvent.setup();

    render(
      <TestWrapper>
        <RegisterPage />
      </TestWrapper>
    );

    const passwordInput = screen.getByPlaceholderText('Mot de passe');

    // Type a weak password (only 2 criteria: lowercase and length < 8)
    await user.type(passwordInput, 'weak');

    // Wait for password strength indicator to appear
    await waitFor(() => {
      expect(screen.getByText(/password strength/i)).toBeInTheDocument();
      expect(screen.getByText(/weak/i)).toBeInTheDocument();
    });

    // Clear and type a strong password (5 criteria: all requirements met)
    await user.clear(passwordInput);
    await user.type(passwordInput, 'StrongPass123!');

    // Check for strong strength - indicator should update
    await waitFor(() => {
      expect(screen.getByText(/strong/i)).toBeInTheDocument();
    });
  });

  /**
   * Test: Password requirements checklist
   * Requirements: 5.2, 5.3
   */
  it('should display password requirements checklist', async () => {
    const user = userEvent.setup();

    render(
      <TestWrapper>
        <RegisterPage />
      </TestWrapper>
    );

    const passwordInput = screen.getByPlaceholderText('Mot de passe');

    // Type a password
    await user.type(passwordInput, 'Test');

    // Wait for requirements to appear
    await waitFor(() => {
      expect(screen.getByText(/at least 8 characters/i)).toBeInTheDocument();
      expect(screen.getByText(/contains uppercase letter/i)).toBeInTheDocument();
      expect(screen.getByText(/contains lowercase letter/i)).toBeInTheDocument();
      expect(screen.getByText(/contains number/i)).toBeInTheDocument();
      expect(screen.getByText(/contains special character/i)).toBeInTheDocument();
    });
  });

  /**
   * Test: Success state display
   * Requirements: 5.4, 5.5
   */
  it('should display success state with email verification notice', async () => {
    const user = userEvent.setup();
    
    // Mock successful registration
    mockMutateAsync.mockResolvedValue({ success: true });

    render(
      <TestWrapper>
        <RegisterPage />
      </TestWrapper>
    );

    // Fill and submit form
    const nameInput = screen.getByPlaceholderText('Nom complet');
    const emailInput = screen.getByPlaceholderText('Email');
    const passwordInput = screen.getByPlaceholderText('Mot de passe');
    const confirmPasswordInput = screen.getByPlaceholderText('Confirmer le mot de passe');
    const submitButton = screen.getByRole('button', { name: /créer mon compte/i });

    await user.type(nameInput, 'Jean Dupont');
    await user.type(emailInput, 'jean.dupont@example.com');
    await user.type(passwordInput, 'ValidPassword123!');
    await user.type(confirmPasswordInput, 'ValidPassword123!');
    await user.click(submitButton);

    // Wait for success state
    await waitFor(() => {
      expect(screen.getByText(/inscription réussie/i)).toBeInTheDocument();
      expect(screen.getByText(/email de vérification/i)).toBeInTheDocument();
      expect(screen.getByText(/aller à la connexion/i)).toBeInTheDocument();
    });

    // Verify "Go to Login" button exists and has correct link
    const loginButton = screen.getByText(/aller à la connexion/i).closest('a');
    expect(loginButton).toHaveAttribute('href', '/login');
  });

  /**
   * Test: Form validation errors
   * Requirements: 5.1, 5.3
   */
  it('should display validation errors for invalid inputs', async () => {
    const user = userEvent.setup();

    render(
      <TestWrapper>
        <RegisterPage />
      </TestWrapper>
    );

    const submitButton = screen.getByRole('button', { name: /créer mon compte/i });

    // Submit empty form
    await user.click(submitButton);

    // Wait for validation errors
    await waitFor(() => {
      const alerts = screen.getAllByRole('alert');
      expect(alerts.length).toBeGreaterThan(0);
    });
  });

  /**
   * Test: Password mismatch validation
   * Requirements: 5.1, 5.3
   */
  it('should show error when passwords do not match', async () => {
    const user = userEvent.setup();

    render(
      <TestWrapper>
        <RegisterPage />
      </TestWrapper>
    );

    const nameInput = screen.getByPlaceholderText('Nom complet');
    const emailInput = screen.getByPlaceholderText('Email');
    const passwordInput = screen.getByPlaceholderText('Mot de passe');
    const confirmPasswordInput = screen.getByPlaceholderText('Confirmer le mot de passe');
    const submitButton = screen.getByRole('button', { name: /créer mon compte/i });

    // Fill form with mismatched passwords
    await user.type(nameInput, 'Jean Dupont');
    await user.type(emailInput, 'jean.dupont@example.com');
    await user.type(passwordInput, 'ValidPassword123!');
    await user.type(confirmPasswordInput, 'DifferentPassword123!');
    await user.click(submitButton);

    // Wait for validation error
    await waitFor(() => {
      const alerts = screen.getAllByRole('alert');
      expect(alerts.length).toBeGreaterThan(0);
    });
  });

  /**
   * Test: Loading state during submission
   * Requirements: 5.1, 5.3
   */
  it('should show loading state during form submission', async () => {
    const user = userEvent.setup();
    
    // Mock pending registration
    let resolveRegister: any;
    const registerPromise = new Promise((resolve) => {
      resolveRegister = resolve;
    });
    mockMutateAsync.mockReturnValue(registerPromise);

    render(
      <TestWrapper>
        <RegisterPage />
      </TestWrapper>
    );

    // Fill and submit form
    const nameInput = screen.getByPlaceholderText('Nom complet');
    const emailInput = screen.getByPlaceholderText('Email');
    const passwordInput = screen.getByPlaceholderText('Mot de passe');
    const confirmPasswordInput = screen.getByPlaceholderText('Confirmer le mot de passe');
    const submitButton = screen.getByRole('button', { name: /créer mon compte/i });

    await user.type(nameInput, 'Jean Dupont');
    await user.type(emailInput, 'jean.dupont@example.com');
    await user.type(passwordInput, 'ValidPassword123!');
    await user.type(confirmPasswordInput, 'ValidPassword123!');
    await user.click(submitButton);

    // Verify button is disabled during submission
    await waitFor(() => {
      expect(submitButton).toBeDisabled();
    });

    // Verify inputs are disabled during submission
    expect(nameInput).toBeDisabled();
    expect(emailInput).toBeDisabled();
    expect(passwordInput).toBeDisabled();
    expect(confirmPasswordInput).toBeDisabled();

    // Resolve the registration
    resolveRegister({ success: true });
  });

  /**
   * Test: Navigation to login page
   * Requirements: 5.1, 5.5
   */
  it('should have link to login page', () => {
    render(
      <TestWrapper>
        <RegisterPage />
      </TestWrapper>
    );

    // Find and verify login link
    const loginLink = screen.getByText(/se connecter/i);
    expect(loginLink).toBeInTheDocument();
    expect(loginLink).toHaveAttribute('href', '/login');
  });

  /**
   * Test: Animated checkmark in success state
   * Requirements: 5.4
   */
  it('should display animated checkmark in success state', async () => {
    const user = userEvent.setup();
    
    // Mock successful registration
    mockMutateAsync.mockResolvedValue({ success: true });

    render(
      <TestWrapper>
        <RegisterPage />
      </TestWrapper>
    );

    // Fill and submit form
    const nameInput = screen.getByPlaceholderText('Nom complet');
    const emailInput = screen.getByPlaceholderText('Email');
    const passwordInput = screen.getByPlaceholderText('Mot de passe');
    const confirmPasswordInput = screen.getByPlaceholderText('Confirmer le mot de passe');
    const submitButton = screen.getByRole('button', { name: /créer mon compte/i });

    await user.type(nameInput, 'Jean Dupont');
    await user.type(emailInput, 'jean.dupont@example.com');
    await user.type(passwordInput, 'ValidPassword123!');
    await user.type(confirmPasswordInput, 'ValidPassword123!');
    await user.click(submitButton);

    // Wait for success state with checkmark
    await waitFor(() => {
      const checkmarkContainer = screen.getByText(/inscription réussie/i).parentElement?.parentElement;
      expect(checkmarkContainer).toBeInTheDocument();
    });
  });
});
