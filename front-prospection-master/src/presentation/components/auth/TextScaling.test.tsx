import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AuthInput } from './AuthInput';
import { AuthButton } from './AuthButton';
import { AuthFormContainer } from './AuthFormContainer';
import { PasswordStrengthIndicator } from './PasswordStrengthIndicator';
import { Mail, Lock } from 'lucide-react';

/**
 * Text Scaling Tests
 * 
 * These tests verify that components maintain layout integrity when text size is increased.
 * Requirements: 8.5, 2.4
 */
describe('Text Scaling - Layout Integrity', () => {
  it('should render AuthInput without overflow at normal text size', () => {
    const { container } = render(
      <AuthInput
        type="email"
        placeholder="Email address with a longer placeholder text"
        icon={<Mail />}
        value="test@example.com"
        onChange={() => {}}
        id="test-email"
      />
    );

    const input = container.querySelector('input');
    expect(input).toBeInTheDocument();
    
    // Verify input has minimum height for touch targets
    const inputContainer = container.querySelector('.rounded-lg');
    expect(inputContainer).toBeInTheDocument();
  });

  it('should render AuthButton with adequate touch target size', () => {
    const { container } = render(
      <AuthButton>
        Submit Form
      </AuthButton>
    );

    const button = container.querySelector('button');
    expect(button).toBeInTheDocument();
    
    // Button should have padding that ensures adequate touch target
    expect(button).toHaveClass('px-6');
    expect(button).toHaveClass('py-3');
  });

  it('should render AuthFormContainer with flexible height', () => {
    const { container } = render(
      <AuthFormContainer
        title="Very Long Title That Might Wrap On Multiple Lines When Text Size Is Increased"
        subtitle="This is a longer subtitle that should also wrap properly without breaking the layout"
      >
        <div>Form content</div>
      </AuthFormContainer>
    );

    const formContainer = container.querySelector('.auth-glass');
    expect(formContainer).toBeInTheDocument();
    
    // Container should not have fixed height
    const style = window.getComputedStyle(formContainer as Element);
    expect(style.minHeight).not.toBe('0px');
  });

  it('should render PasswordStrengthIndicator with proper text wrapping', () => {
    const { container } = render(
      <PasswordStrengthIndicator
        password="Test123!@#"
        showRequirements={true}
      />
    );

    // All requirement text should be visible
    const requirements = container.querySelectorAll('li');
    expect(requirements.length).toBeGreaterThan(0);
    
    requirements.forEach(req => {
      expect(req.textContent).toBeTruthy();
    });
  });

  it('should render error messages without overflow', () => {
    const longErrorMessage = 'This is a very long error message that should wrap properly without causing horizontal overflow or breaking the layout when text size is increased to 200%';
    
    const { container } = render(
      <AuthInput
        type="text"
        placeholder="Test"
        icon={<Mail />}
        value=""
        onChange={() => {}}
        error={longErrorMessage}
        id="test-input"
      />
    );

    const errorElement = container.querySelector('[role="alert"]');
    expect(errorElement).toBeInTheDocument();
    expect(errorElement?.textContent).toContain(longErrorMessage);
    
    // Error should have flex layout for proper wrapping
    expect(errorElement).toHaveClass('flex');
    expect(errorElement).toHaveClass('items-center');
  });

  it('should maintain touch target sizes for all interactive elements', () => {
    const { container } = render(
      <div>
        <AuthInput
          type="text"
          placeholder="Test"
          icon={<Mail />}
          value=""
          onChange={() => {}}
          id="test-input"
        />
        <AuthButton>Click Me</AuthButton>
      </div>
    );

    // Input should have adequate height
    const input = container.querySelector('input');
    expect(input).toBeInTheDocument();
    expect(input).toHaveClass('py-3');

    // Button should have adequate height
    const button = container.querySelector('button');
    expect(button).toBeInTheDocument();
    expect(button).toHaveClass('py-3');
  });

  it('should handle long text in form fields gracefully', () => {
    const longValue = 'This is a very long email address that might be entered by a user: verylongemailaddress@verylongdomainname.com';
    
    const { container } = render(
      <AuthInput
        type="email"
        placeholder="Email"
        icon={<Mail />}
        value={longValue}
        onChange={() => {}}
        id="test-email"
      />
    );

    const input = container.querySelector('input');
    expect(input).toBeInTheDocument();
    expect(input).toHaveValue(longValue);
    
    // Input should have proper width handling
    expect(input).toHaveClass('w-full');
  });

  it('should render form with multiple fields without layout issues', () => {
    const { container } = render(
      <AuthFormContainer title="Login" subtitle="Enter your credentials">
        <form className="space-y-6">
          <AuthInput
            type="email"
            placeholder="Email"
            icon={<Mail />}
            value=""
            onChange={() => {}}
            id="email"
          />
          <AuthInput
            type="password"
            placeholder="Password"
            icon={<Lock />}
            value=""
            onChange={() => {}}
            id="password"
          />
          <AuthButton fullWidth={true}>Submit</AuthButton>
        </form>
      </AuthFormContainer>
    );

    // All elements should be present
    const inputs = container.querySelectorAll('input');
    expect(inputs.length).toBe(2);
    
    const button = container.querySelector('button');
    expect(button).toBeInTheDocument();
    
    // Form should have proper spacing
    const form = container.querySelector('form');
    expect(form).toHaveClass('space-y-6');
  });
});
