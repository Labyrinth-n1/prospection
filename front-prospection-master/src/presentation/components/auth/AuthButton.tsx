import React from 'react';
import { Loader2 } from 'lucide-react';

interface AuthButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit';
  variant?: 'primary' | 'secondary' | 'outline';
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
}

/**
 * AuthButton Component
 * 
 * Primary action button with loading state and animations.
 * Features gradient background, hover effects (scale + glow), and loading spinner.
 * 
 * @param children - Button content
 * @param onClick - Click handler
 * @param type - Button type (button or submit)
 * @param variant - Visual style variant
 * @param loading - Whether the button is in loading state
 * @param disabled - Whether the button is disabled
 * @param fullWidth - Whether the button should take full width
 */
export const AuthButton: React.FC<AuthButtonProps> = ({
  children,
  onClick,
  type = 'button',
  variant = 'primary',
  loading = false,
  disabled = false,
  fullWidth = false,
}) => {
  const isDisabled = disabled || loading;

  const baseClasses = `
    relative inline-flex items-center justify-center gap-2
    rounded-lg px-6 py-3 font-semibold text-white
    transition-all duration-150 ease-out
    focus-visible:outline focus-visible:outline-3 focus-visible:outline-blue-500 focus-visible:outline-offset-2
    disabled:cursor-not-allowed disabled:opacity-50
    ${fullWidth ? 'w-full' : ''}
  `;

  const variantClasses = {
    primary: `
      auth-button-gradient
      ${!isDisabled ? 'hover:scale-105 hover:shadow-[0_0_20px_rgba(59,130,246,0.5)]' : ''}
      ${!isDisabled ? 'active:scale-98' : ''}
    `,
    secondary: `
      bg-white/10 backdrop-blur-sm border border-white/20
      ${!isDisabled ? 'hover:bg-white/20 hover:border-white/30' : ''}
    `,
    outline: `
      bg-transparent border-2 border-white/50
      ${!isDisabled ? 'hover:bg-white/10 hover:border-white' : ''}
    `,
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={isDisabled}
      className={`${baseClasses} ${variantClasses[variant]}`}
      aria-busy={loading}
    >
      {/* Loading Spinner */}
      {loading && (
        <Loader2
          className="auth-spin h-5 w-5"
          aria-hidden="true"
        />
      )}

      {/* Button Content */}
      <span className={loading ? 'opacity-70' : ''}>{children}</span>
    </button>
  );
};
