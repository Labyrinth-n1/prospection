import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import * as fc from 'fast-check';
import { AuthInput } from './AuthInput';
import { ErrorAlert } from './ErrorAlert';
import { Mail } from 'lucide-react';

/**
 * Feature: auth-pages-redesign, Property 6: Error Message Display
 * 
 * Property: For any form validation error or API error, the error message should be 
 * displayed to the user and announced to screen readers.
 * 
 * Validates: Requirements 3.5, 8.3, 10.3
 */
describe('Error Message Display - Property 6: Error Message Display', () => {
  it('should display error messages with proper ARIA attributes for screen readers', () => {
    fc.assert(
      fc.property(
        // Generate random error messages and input values
        fc.option(fc.string({ minLength: 1, maxLength: 200 }), { nil: undefined }),
        fc.string({ minLength: 0, maxLength: 100 }),
        fc.string({ minLength: 1, maxLength: 50 }), // input id
        (errorMessage, inputValue, inputId) => {
          const { container } = render(
            <AuthInput
              type="text"
              placeholder="Test Input"
              icon={<Mail />}
              value={inputValue}
              onChange={() => {}}
              error={errorMessage}
              id={inputId}
            />
          );

          const input = container.querySelector('input');
          expect(input).toBeInTheDocument();

          // Property: When error exists, it must be displayed and announced
          if (errorMessage) {
            // 1. Error message should be visible in the DOM
            const errorElement = container.querySelector('[role="alert"]');
            expect(errorElement).toBeInTheDocument();
            expect(errorElement?.textContent).toContain(errorMessage);

            // 2. Error should have aria-live for screen reader announcement
            expect(errorElement).toHaveAttribute('aria-live', 'polite');

            // 3. Input should be marked as invalid
            expect(input).toHaveAttribute('aria-invalid', 'true');

            // 4. Input should reference the error via aria-describedby
            expect(input).toHaveAttribute('aria-describedby', `${inputId}-error`);

            // 5. Error element should have the correct ID
            expect(errorElement).toHaveAttribute('id', `${inputId}-error`);

            // 6. Error should have an icon for non-color indication
            const errorIcon = errorElement?.querySelector('svg');
            expect(errorIcon).toBeInTheDocument();
            expect(errorIcon).toHaveAttribute('aria-hidden', 'true');
          } else {
            // Property: When no error, no alert should be present
            const alertElements = container.querySelectorAll('[role="alert"]');
            expect(alertElements.length).toBe(0);

            // Input should not be marked as invalid
            expect(input).not.toHaveAttribute('aria-invalid', 'true');
          }

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should ensure error messages are accessible to screen readers with proper structure', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 150 }).filter(s => s.trim().length > 0),
        fc.string({ minLength: 0, maxLength: 50 }),
        (errorMessage, inputValue) => {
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

          // Property: Error region must be properly structured for accessibility
          const errorElement = container.querySelector('[role="alert"]');
          expect(errorElement).toBeInTheDocument();

          // 1. Must have role="alert" for immediate announcement
          expect(errorElement).toHaveAttribute('role', 'alert');

          // 2. Must have aria-live="polite" for non-intrusive announcement
          expect(errorElement).toHaveAttribute('aria-live', 'polite');

          // 3. Error text must be present and readable
          expect(errorElement?.textContent).toBeTruthy();
          expect(errorElement?.textContent?.trim().length).toBeGreaterThan(0);

          // 4. Error must be associated with the input
          const input = container.querySelector('input');
          const describedBy = input?.getAttribute('aria-describedby');
          expect(describedBy).toBeTruthy();
          expect(errorElement?.id).toBe(describedBy);

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should display multiple error states consistently across different input types', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('text', 'email', 'password'),
        fc.option(fc.string({ minLength: 1, maxLength: 100 }), { nil: undefined }),
        fc.string({ minLength: 0, maxLength: 50 }),
        (inputType, errorMessage, inputValue) => {
          const { container } = render(
            <AuthInput
              type={inputType as 'text' | 'email' | 'password'}
              placeholder={`Test ${inputType}`}
              icon={<Mail />}
              value={inputValue}
              onChange={() => {}}
              error={errorMessage}
              id={`test-${inputType}`}
            />
          );

          // Property: Error display should be consistent across all input types
          if (errorMessage) {
            const errorElement = container.querySelector('[role="alert"]');
            expect(errorElement).toBeInTheDocument();
            
            // All error elements should have the same structure
            expect(errorElement).toHaveAttribute('role', 'alert');
            expect(errorElement).toHaveAttribute('aria-live', 'polite');
            expect(errorElement?.textContent).toContain(errorMessage);

            // All inputs should be marked invalid the same way
            const input = container.querySelector('input');
            expect(input).toHaveAttribute('aria-invalid', 'true');
            expect(input).toHaveAttribute('aria-describedby', `test-${inputType}-error`);
          }

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should ensure error messages have visual indicators beyond color', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 100 }).filter(s => s.trim().length > 0),
        (errorMessage) => {
          const { container } = render(
            <AuthInput
              type="text"
              placeholder="Test"
              icon={<Mail />}
              value=""
              onChange={() => {}}
              error={errorMessage}
              id="test-input"
            />
          );

          // Property: Error must have non-color indicators (icons, text)
          const errorElement = container.querySelector('[role="alert"]');
          expect(errorElement).toBeInTheDocument();

          // 1. Error should have an icon (visual indicator beyond color)
          const icon = errorElement?.querySelector('svg');
          expect(icon).toBeInTheDocument();

          // 2. Icon should be marked as decorative for screen readers
          expect(icon).toHaveAttribute('aria-hidden', 'true');

          // 3. Error text should be present (text indicator)
          const textContent = errorElement?.textContent;
          expect(textContent).toBeTruthy();
          expect(textContent).toContain(errorMessage);

          // 4. Input container should have visual border change (tested via class)
          const inputContainer = container.querySelector('.border-red-500');
          expect(inputContainer).toBeInTheDocument();

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle error state transitions properly', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 100 }),
        fc.string({ minLength: 0, maxLength: 50 }),
        (errorMessage, inputValue) => {
          // Test with error
          const { container: containerWithError, rerender } = render(
            <AuthInput
              type="text"
              placeholder="Test"
              icon={<Mail />}
              value={inputValue}
              onChange={() => {}}
              error={errorMessage}
              id="test-input"
            />
          );

          // Verify error is displayed
          let errorElement = containerWithError.querySelector('[role="alert"]');
          expect(errorElement).toBeInTheDocument();

          // Test without error (error cleared)
          rerender(
            <AuthInput
              type="text"
              placeholder="Test"
              icon={<Mail />}
              value={inputValue}
              onChange={() => {}}
              error={undefined}
              id="test-input"
            />
          );

          // Verify error is removed
          errorElement = containerWithError.querySelector('[role="alert"]');
          expect(errorElement).not.toBeInTheDocument();

          // Verify input is no longer invalid
          const input = containerWithError.querySelector('input');
          expect(input).not.toHaveAttribute('aria-invalid', 'true');

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
});

/**
 * ErrorAlert Component Tests
 * Testing dismissal functionality and fade-out animation
 */
describe('ErrorAlert - Dismissal and Animation', () => {
  it('should display error alert with dismiss button', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 200 }),
        (errorMessage) => {
          const { container } = render(
            <ErrorAlert message={errorMessage} />
          );

          // Property: Error alert must be displayed with dismiss functionality
          const alertElement = container.querySelector('[role="alert"]');
          expect(alertElement).toBeInTheDocument();
          expect(alertElement?.textContent).toContain(errorMessage);

          // Must have dismiss button
          const dismissButton = container.querySelector('button[aria-label="Dismiss error"]');
          expect(dismissButton).toBeInTheDocument();

          // Must have error icon
          const icon = alertElement?.querySelector('svg');
          expect(icon).toBeInTheDocument();

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should have proper ARIA attributes for screen reader announcement', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 150 }),
        (errorMessage) => {
          const { container } = render(
            <ErrorAlert message={errorMessage} />
          );

          // Property: Error alert must be properly announced to screen readers
          const alertElement = container.querySelector('[role="alert"]');
          expect(alertElement).toBeInTheDocument();

          // Must have role="alert" for immediate announcement
          expect(alertElement).toHaveAttribute('role', 'alert');

          // Must have aria-live="assertive" for important errors
          expect(alertElement).toHaveAttribute('aria-live', 'assertive');

          // Dismiss button must have accessible label
          const dismissButton = container.querySelector('button');
          expect(dismissButton).toHaveAttribute('aria-label', 'Dismiss error');

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should apply fade-out animation classes when dismissing', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 100 }),
        (errorMessage) => {
          const { container } = render(
            <ErrorAlert message={errorMessage} />
          );

          const alertElement = container.querySelector('[role="alert"]');
          expect(alertElement).toBeInTheDocument();

          // Property: Alert must have transition classes for animation
          expect(alertElement?.className).toContain('transition-all');
          expect(alertElement?.className).toContain('duration-300');

          // Initial state should have opacity-100
          expect(alertElement?.className).toContain('opacity-100');

          return true;
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should maintain consistent error display structure across different message lengths', () => {
    fc.assert(
      fc.property(
        fc.oneof(
          fc.string({ minLength: 1, maxLength: 20 }), // Short message
          fc.string({ minLength: 50, maxLength: 100 }), // Medium message
          fc.string({ minLength: 150, maxLength: 300 }), // Long message
        ),
        (errorMessage) => {
          const { container } = render(
            <ErrorAlert message={errorMessage} />
          );

          // Property: Structure should be consistent regardless of message length
          const alertElement = container.querySelector('[role="alert"]');
          expect(alertElement).toBeInTheDocument();

          // Must always have icon
          const icon = alertElement?.querySelector('svg');
          expect(icon).toBeInTheDocument();

          // Must always have dismiss button
          const dismissButton = container.querySelector('button[aria-label="Dismiss error"]');
          expect(dismissButton).toBeInTheDocument();

          // Must always have the message
          expect(alertElement?.textContent).toContain(errorMessage);

          // Must have proper layout classes
          expect(alertElement?.className).toContain('flex');
          expect(alertElement?.className).toContain('items-start');
          expect(alertElement?.className).toContain('gap-3');

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should have accessible focus management for dismiss button', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 100 }),
        (errorMessage) => {
          const { container } = render(
            <ErrorAlert message={errorMessage} />
          );

          // Property: Dismiss button must be keyboard accessible
          const dismissButton = container.querySelector('button');
          expect(dismissButton).toBeInTheDocument();

          // Must have focus-visible styles
          expect(dismissButton?.className).toContain('focus-visible:outline');

          // Must be a button element (not a div with onClick)
          expect(dismissButton?.tagName).toBe('BUTTON');

          // Must have type="button" to prevent form submission
          expect(dismissButton).toHaveAttribute('type', 'button');

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
});
