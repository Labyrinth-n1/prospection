import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import * as fc from 'fast-check';
import { AuthButton } from './AuthButton';
import { AuthInput } from './AuthInput';
import { Mail } from 'lucide-react';

/**
 * Feature: auth-pages-redesign, Property 5: Loading State Consistency
 * 
 * Property: For any form submission, when the request is pending, all form inputs
 * should be disabled and the submit button should show a loading indicator.
 * 
 * Validates: Requirements 10.1, 10.2
 */
describe('Loading State - Property 5: Loading State Consistency', () => {
  it('should disable submit button and show loading indicator when loading is true', () => {
    fc.assert(
      fc.property(
        // Generate random loading states
        fc.boolean(),
        // Generate random button text
        fc.string({ minLength: 1, maxLength: 50 }),
        (isLoading, buttonText) => {
          // Render the button
          const { container } = render(
            <AuthButton
              type="submit"
              variant="primary"
              loading={isLoading}
              disabled={isLoading}
              fullWidth={true}
            >
              {buttonText}
            </AuthButton>
          );

          const button = container.querySelector('button');
          expect(button).toBeInTheDocument();

          // Property: When loading is true, button must be disabled
          if (isLoading) {
            expect(button).toBeDisabled();
            expect(button).toHaveAttribute('aria-busy', 'true');
            
            // Loading spinner should be present
            const spinner = container.querySelector('.auth-spin');
            expect(spinner).toBeInTheDocument();
          } else {
            // When not loading, button should not be disabled (unless explicitly disabled)
            expect(button).not.toBeDisabled();
            expect(button).toHaveAttribute('aria-busy', 'false');
            
            // Loading spinner should not be present
            const spinner = container.querySelector('.auth-spin');
            expect(spinner).not.toBeInTheDocument();
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should disable form inputs when disabled prop is true', () => {
    fc.assert(
      fc.property(
        // Generate random disabled states
        fc.boolean(),
        // Generate random input values
        fc.string({ minLength: 0, maxLength: 100 }),
        // Generate random placeholders
        fc.string({ minLength: 1, maxLength: 50 }),
        (isDisabled, inputValue, placeholder) => {
          // Render the input
          const { container } = render(
            <AuthInput
              type="text"
              placeholder={placeholder}
              icon={<Mail />}
              value={inputValue}
              onChange={() => {}}
              disabled={isDisabled}
              id="test-input"
            />
          );

          const input = container.querySelector('input');
          expect(input).toBeInTheDocument();

          // Property: When disabled is true, input must be disabled
          if (isDisabled) {
            expect(input).toBeDisabled();
          } else {
            expect(input).not.toBeDisabled();
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should maintain loading state consistency across multiple form elements', () => {
    fc.assert(
      fc.property(
        // Generate random loading state
        fc.boolean(),
        // Generate random number of inputs (1-5)
        fc.integer({ min: 1, max: 5 }),
        (isLoading, numInputs) => {
          // Create array of input values
          const inputs = Array.from({ length: numInputs }, (_, i) => ({
            id: `input-${i}`,
            value: `value-${i}`,
            placeholder: `Placeholder ${i}`,
          }));

          // Render form with multiple inputs and a button
          const { container } = render(
            <div>
              {inputs.map((input) => (
                <AuthInput
                  key={input.id}
                  type="text"
                  placeholder={input.placeholder}
                  icon={<Mail />}
                  value={input.value}
                  onChange={() => {}}
                  disabled={isLoading}
                  id={input.id}
                />
              ))}
              <AuthButton
                type="submit"
                variant="primary"
                loading={isLoading}
                disabled={isLoading}
              >
                Submit
              </AuthButton>
            </div>
          );

          // Property: All inputs and button must have consistent disabled state
          const allInputs = container.querySelectorAll('input');
          const button = container.querySelector('button');

          expect(allInputs.length).toBe(numInputs);
          expect(button).toBeInTheDocument();

          if (isLoading) {
            // All inputs should be disabled
            allInputs.forEach((input) => {
              expect(input).toBeDisabled();
            });

            // Button should be disabled and show loading
            expect(button).toBeDisabled();
            expect(button).toHaveAttribute('aria-busy', 'true');
            
            const spinner = container.querySelector('.auth-spin');
            expect(spinner).toBeInTheDocument();
          } else {
            // All inputs should be enabled
            allInputs.forEach((input) => {
              expect(input).not.toBeDisabled();
            });

            // Button should be enabled and not show loading
            expect(button).not.toBeDisabled();
            expect(button).toHaveAttribute('aria-busy', 'false');
            
            const spinner = container.querySelector('.auth-spin');
            expect(spinner).not.toBeInTheDocument();
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should prevent button interaction when loading', () => {
    fc.assert(
      fc.property(
        fc.boolean(),
        (isLoading) => {
          const { container } = render(
            <AuthButton
              type="submit"
              loading={isLoading}
              disabled={isLoading}
            >
              Submit
            </AuthButton>
          );

          const button = container.querySelector('button');
          expect(button).toBeInTheDocument();

          // Property: Disabled button should have cursor-not-allowed class
          if (isLoading) {
            expect(button).toHaveClass('disabled:cursor-not-allowed');
            expect(button).toHaveClass('disabled:opacity-50');
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});
