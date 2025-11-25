import React, { useState } from 'react';

interface AuthInputProps {
  type: 'text' | 'email' | 'password';
  placeholder: string;
  icon: React.ReactNode;
  error?: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  disabled?: boolean;
  autoComplete?: string;
  name?: string;
  id?: string;
  label?: string;
  'aria-label'?: string;
}

/**
 * AuthInput Component
 * 
 * Styled input field with icon, validation, and animations.
 * Features focus glow effect, error state with shake animation, and smooth transitions.
 * 
 * @param type - Input type (text, email, or password)
 * @param placeholder - Placeholder text
 * @param icon - Icon element to display on the left
 * @param error - Error message to display below the input
 * @param value - Current input value
 * @param onChange - Callback when input value changes
 * @param onBlur - Callback when input loses focus
 * @param disabled - Whether the input is disabled
 * @param autoComplete - Autocomplete attribute value
 * @param name - Input name attribute
 * @param id - Input id attribute
 */
export const AuthInput: React.FC<AuthInputProps> = ({
  type,
  placeholder,
  icon,
  error,
  value,
  onChange,
  onBlur,
  disabled = false,
  autoComplete,
  name,
  id,
  label,
  'aria-label': ariaLabel,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [hasError, setHasError] = useState(false);

  // Trigger shake animation when error appears
  React.useEffect(() => {
    if (error) {
      setHasError(true);
      const timer = setTimeout(() => setHasError(false), 500);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const handleFocus = () => {
    setIsFocused(true);
  };

  const handleBlur = () => {
    setIsFocused(false);
    onBlur?.();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
  };

  return (
    <div className="w-full">
      {/* Label (if provided) */}
      {label && (
        <label htmlFor={id} className="mb-2 block text-sm font-medium text-white/90">
          {label}
        </label>
      )}

      {/* Input Container */}
      <div
        className={`
          relative flex items-center rounded-lg border bg-white/10 backdrop-blur-sm
          transition-all duration-300
          ${hasError ? 'auth-shake' : ''}
          ${error ? 'border-red-500' : 'border-white/20'}
          ${isFocused && !error ? 'border-blue-500 shadow-[0_0_0_3px_rgba(59,130,246,0.3)]' : ''}
          ${disabled ? 'cursor-not-allowed opacity-50' : ''}
        `}
        role="group"
      >
        {/* Icon */}
        <div className="pointer-events-none absolute left-4 flex items-center text-white/60" aria-hidden="true">
          {icon}
        </div>

        {/* Input Field */}
        <input
          type={type}
          id={id}
          name={name}
          value={value}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={placeholder}
          disabled={disabled}
          autoComplete={autoComplete}
          className="
            w-full rounded-lg bg-transparent px-12 py-3 text-white
            placeholder:text-white/50
            focus:outline-none
            focus-visible:outline-none
            disabled:cursor-not-allowed
          "
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          aria-label={ariaLabel || label || placeholder}
        />
      </div>

      {/* Error Message */}
      {error && (
        <div
          id={`${id}-error`}
          className="mt-2 flex items-center gap-2 text-sm text-red-400"
          role="alert"
          aria-live="polite"
        >
          <svg
            className="h-4 w-4 flex-shrink-0"
            fill="currentColor"
            viewBox="0 0 20 20"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
              clipRule="evenodd"
            />
          </svg>
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};
