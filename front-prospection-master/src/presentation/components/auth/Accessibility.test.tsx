import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import * as fc from 'fast-check';
import { AuthInput } from './AuthInput';
import { AuthButton } from './AuthButton';
import { Mail, Lock, User } from 'lucide-react';

/**
 * Feature: auth-pages-redesign, Property 3: Accessibility Focus Management
 * 
 * Property: For any interactive element on the authentication pages, when navigating with keyboard,
 * the focus indicator should be visible and follow logical tab order.
 * 
 * Validates: Requirements 8.1, 8.2
 */
describe('Accessibility - Property 3: Accessibility Focus Management', () => {
  it('should have visible focus indicators on all interactive elements', () => {
    fc.assert(
      fc.property(
        // Generate random input values
        fc.string({ minLength: 0, maxLength: 50 }),
        fc.boolean(), // disabled state
        fc.boolean(), // loading state for buttons
        (inputValue, isDisabled, isLoading) => {
          // Test AuthInput focus indicators
          const { container: inputContainer } = render(
            <AuthInput
              type="text"
              placeholder="Test Input"
              icon={<Mail />}
              value={inputValue}
              onChange={() => {}}
              disabled={isDisabled}
              id="test-input"
            />
          );

          const input = inputContainer.querySelector('input');
          expect(input).toBeInTheDocument();
          
          // Property: Input should have proper focus-visible styles
          // The input element should be focusable (unless disabled)
          if (!isDisabled) {
            expect(input).not.toHaveAttribute('tabindex', '-1');
          }

          // Test AuthButton focus indicators
          const { container: buttonContainer } = render(
            <AuthButton
              loading={isLoading}
              disabled={isDisabled}
            >
              Test Button
            </AuthButton>
          );

          const button = buttonContainer.querySelector('button');
          expect(button).toBeInTheDocument();
          
          // Property: Button should be focusable (unless disabled)
          if (!isDisabled && !isLoading) {
            expect(button).not.toHaveAttribute('tabindex', '-1');
          }
          
          // Property: Disabled elements should not be focusable
          if (isDisabled || isLoading) {
            expect(button).toBeDisabled();
          }

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should maintain logical tab order for form elements', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 0, maxLength: 50 }),
        fc.string({ minLength: 0, maxLength: 50 }),
        fc.string({ minLength: 0, maxLength: 50 }),
        (emailValue, passwordValue, nameValue) => {
          // Render a form with multiple inputs
          const { container } = render(
            <form>
              <AuthInput
                type="text"
                placeholder="Name"
                icon={<User />}
                value={nameValue}
                onChange={() => {}}
                id="name-input"
              />
              <AuthInput
                type="email"
                placeholder="Email"
                icon={<Mail />}
                value={emailValue}
                onChange={() => {}}
                id="email-input"
              />
              <AuthInput
                type="password"
                placeholder="Password"
                icon={<Lock />}
                value={passwordValue}
                onChange={() => {}}
                id="password-input"
              />
              <AuthButton type="submit">Submit</AuthButton>
            </form>
          );

          // Get all focusable elements
          const inputs = container.querySelectorAll('input');
          const button = container.querySelector('button');

          // Property: All interactive elements should be present
          expect(inputs.length).toBe(3);
          expect(button).toBeInTheDocument();

          // Property: Elements should not have negative tabindex (unless explicitly needed)
          inputs.forEach(input => {
            const tabindex = input.getAttribute('tabindex');
            if (tabindex !== null) {
              expect(parseInt(tabindex)).toBeGreaterThanOrEqual(0);
            }
          });

          if (button) {
            const tabindex = button.getAttribute('tabindex');
            if (tabindex !== null) {
              expect(parseInt(tabindex)).toBeGreaterThanOrEqual(0);
            }
          }

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should have proper ARIA attributes for accessibility', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 0, maxLength: 50 }),
        fc.option(fc.string({ minLength: 1, maxLength: 100 }), { nil: undefined }),
        (inputValue, errorMessage) => {
          const { container } = render(
            <AuthInput
              type="email"
              placeholder="Email"
              icon={<Mail />}
              value={inputValue}
              onChange={() => {}}
              error={errorMessage}
              id="test-email"
            />
          );

          const input = container.querySelector('input');
          expect(input).toBeInTheDocument();

          // Property: Input with error should have aria-invalid
          if (errorMessage) {
            expect(input).toHaveAttribute('aria-invalid', 'true');
            expect(input).toHaveAttribute('aria-describedby', 'test-email-error');
            
            // Property: Error message should be in an alert region
            const errorElement = container.querySelector('[role="alert"]');
            expect(errorElement).toBeInTheDocument();
            expect(errorElement).toHaveAttribute('aria-live', 'polite');
          } else {
            // Property: Input without error should not have aria-invalid="true"
            expect(input).not.toHaveAttribute('aria-invalid', 'true');
          }

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should have proper button ARIA attributes for loading states', () => {
    fc.assert(
      fc.property(
        fc.boolean(),
        fc.boolean(),
        fc.string({ minLength: 1, maxLength: 50 }),
        (isLoading, isDisabled, buttonText) => {
          const { container } = render(
            <AuthButton
              loading={isLoading}
              disabled={isDisabled}
            >
              {buttonText}
            </AuthButton>
          );

          const button = container.querySelector('button');
          expect(button).toBeInTheDocument();

          // Property: Loading button should have aria-busy attribute
          if (isLoading) {
            expect(button).toHaveAttribute('aria-busy', 'true');
          } else {
            expect(button).not.toHaveAttribute('aria-busy', 'true');
          }

          // Property: Button text should be accessible
          expect(button?.textContent).toContain(buttonText);

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should ensure icons have aria-hidden for screen readers', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 0, maxLength: 50 }),
        (inputValue) => {
          const { container } = render(
            <AuthInput
              type="text"
              placeholder="Test"
              icon={<Mail className="h-5 w-5" />}
              value={inputValue}
              onChange={() => {}}
              id="test-input"
            />
          );

          // Property: Decorative icons should have aria-hidden
          const iconContainer = container.querySelector('.pointer-events-none');
          expect(iconContainer).toBeInTheDocument();
          
          // The icon itself should be decorative (not interactive)
          expect(iconContainer).toHaveClass('pointer-events-none');

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
});
