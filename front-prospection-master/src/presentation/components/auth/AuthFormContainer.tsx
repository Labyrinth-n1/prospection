import React from 'react';

interface AuthFormContainerProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  maxWidth?: string;
}

/**
 * AuthFormContainer Component
 * 
 * Glassmorphism card container for authentication form elements.
 * Features backdrop blur, semi-transparent background, and responsive sizing.
 * 
 * @param children - Form content to be rendered inside the container
 * @param title - Main heading for the form
 * @param subtitle - Optional descriptive text below the title
 * @param maxWidth - Custom max-width (default: 28rem / 448px)
 */
export const AuthFormContainer: React.FC<AuthFormContainerProps> = ({
  children,
  title,
  subtitle,
  maxWidth = '28rem',
}) => {
  return (
    <div
      className="auth-glass auth-scale-in w-full rounded-2xl p-8 md:p-10 shadow-2xl border-2 border-white/10 relative"
      style={{ maxWidth, minHeight: 'fit-content' }}
      role="region"
      aria-labelledby="auth-form-title"
    >
      {/* Decorative gradient overlay */}
      <div 
        className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"
        aria-hidden="true"
      />
      
      {/* Header */}
      <div className="mb-8 text-center relative">
        <h1 
          id="auth-form-title"
          className="mb-2 text-3xl font-bold text-white md:text-4xl bg-gradient-to-r from-white to-white/90 bg-clip-text"
        >
          {title}
        </h1>
        {subtitle && (
          <p className="text-base text-white/80 md:text-lg" id="auth-form-subtitle">
            {subtitle}
          </p>
        )}
      </div>

      {/* Form Content */}
      <div className="space-y-6">{children}</div>
    </div>
  );
};
