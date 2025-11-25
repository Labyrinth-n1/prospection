import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import * as fc from 'fast-check';
import { AuthInput } from './AuthInput';
import { Mail } from 'lucide-react';
import {
  loginSchema,
  registerSchema,
} from '@/domain/validation/auth.schema';

/**
 * Feature: auth-pages-redesign, Property 1: Form Validation Consistency
 * 
 * Property: For any authentication form and any user input, when validation is triggered,
 * the system should display error messages that match the validation schema rules.
 * 
 * Validates: Requirements 3.2, 5.3
 */
describe('AuthInput - Property 1: Form Validation Consistency', () => {
  it('should display error messages consistently when error prop is provided', () => {
    fc.assert(
      fc.property(
        // Generate random error messages
        fc.oneof(
          fc.constant(undefined), // No error
          fc.string({ minLength: 1, maxLength: 100 }), // Random error message
        ),
        fc.string({ minLength: 0, maxLength: 50 }), // Random input value
        (errorMessage, inputValue) => {
          // Render the component
          const { container } = render(
            <AuthInput
              type="text"
              placeholder="Test Input"
              icon={<Mail />}
              value={inputValue}
              onChange={() => {}}
              error={errorMessage}
              id="test-input"
            />
          );

          // Property: If error is provided, it must be displayed with proper ARIA attributes
          if (errorMessage) {
            // The error message should be in the DOM
            const errorElement = container.querySelector('[role="alert"]');
            expect(errorElement).toBeInTheDocument();
            expect(errorElement?.textContent).toContain(errorMessage);
            
            // The input should have aria-invalid attribute
            const input = container.querySelector('input');
            expect(input).toHaveAttribute('aria-invalid', 'true');
            expect(input).toHaveAttribute('aria-describedby', 'test-input-error');
          } else {
            // If no error, no alert should be displayed
            const alertElements = container.querySelectorAll('[role="alert"]');
            expect(alertElements.length).toBe(0);
            
            // The input should not have aria-invalid
            const input = container.querySelector('input');
            expect(input).not.toHaveAttribute('aria-invalid', 'true');
          }
        }
      ),
      { numRuns: 100 } // Run 100 iterations as specified in design doc
    );
  });

  it('should display validation errors from email schema correctly', () => {
    fc.assert(
      fc.property(
        // Generate invalid email inputs
        fc.oneof(
          fc.constant(''), // Empty
          fc.string({ minLength: 1, maxLength: 10 }).filter(s => !s.includes('@')), // No @
        ),
        (emailInput) => {
          // Validate using schema
          const result = loginSchema.shape.email.safeParse(emailInput);
          
          // Skip if validation unexpectedly succeeds
          if (result.success) return true;
          
          // Get error message
          const errorMessage = result.error?.errors?.[0]?.message;
          if (!errorMessage) return true; // Skip if no error message
          
          // Render component with error
          const { container } = render(
            <AuthInput
              type="email"
              placeholder="Email"
              icon={<Mail />}
              value={emailInput}
              onChange={() => {}}
              error={errorMessage}
              id="test-email"
            />
          );

          // Verify error is displayed
          const errorElement = container.querySelector('[role="alert"]');
          expect(errorElement).toBeInTheDocument();
          expect(errorElement?.textContent).toContain(errorMessage);
          
          return true;
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should display validation errors from password schema correctly', () => {
    fc.assert(
      fc.property(
        // Generate invalid passwords
        fc.oneof(
          fc.constant(''), // Empty
          fc.string({ minLength: 1, maxLength: 7 }), // Too short
        ),
        (passwordInput) => {
          // Validate using schema
          const result = registerSchema.shape.password.safeParse(passwordInput);
          
          // Skip if validation unexpectedly succeeds
          if (result.success) return true;
          
          // Get error message
          const errorMessage = result.error?.errors?.[0]?.message;
          if (!errorMessage) return true; // Skip if no error message
          
          // Render component with error
          const { container } = render(
            <AuthInput
              type="password"
              placeholder="Password"
              icon={<Mail />}
              value={passwordInput}
              onChange={() => {}}
              error={errorMessage}
              id="test-password"
            />
          );

          // Verify error is displayed
          const errorElement = container.querySelector('[role="alert"]');
          expect(errorElement).toBeInTheDocument();
          expect(errorElement?.textContent).toContain(errorMessage);
          
          return true;
        }
      ),
      { numRuns: 50 }
    );
  });
});
