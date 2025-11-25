import React, { useState, useEffect } from 'react';
import { X, AlertCircle } from 'lucide-react';

interface ErrorAlertProps {
  message: string;
  onDismiss?: () => void;
  autoHideDuration?: number;
}

/**
 * ErrorAlert Component
 * 
 * Displays error messages with dismissal functionality and fade-out animation.
 * 
 * @param message - Error message to display
 * @param onDismiss - Optional callback when error is dismissed
 * @param autoHideDuration - Optional duration in ms before auto-hiding (0 = no auto-hide)
 */
export const ErrorAlert: React.FC<ErrorAlertProps> = ({
  message,
  onDismiss,
  autoHideDuration = 0,
}) => {
  const [isVisible, setIsVisible] = useState(true);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    if (autoHideDuration > 0) {
      const timer = setTimeout(() => {
        handleDismiss();
      }, autoHideDuration);

      return () => clearTimeout(timer);
    }
  }, [autoHideDuration]);

  const handleDismiss = () => {
    setIsExiting(true);
    // Wait for animation to complete before hiding
    setTimeout(() => {
      setIsVisible(false);
      onDismiss?.();
    }, 300); // Match animation duration
  };

  if (!isVisible) {
    return null;
  }

  return (
    <div
      role="alert"
      aria-live="assertive"
      className={`
        rounded-lg bg-red-500/10 border border-red-500/20 p-4 text-red-400 text-sm
        flex items-start gap-3
        transition-all duration-300 ease-out
        ${isExiting ? 'opacity-0 scale-95 translate-y-[-10px]' : 'opacity-100 scale-100 translate-y-0'}
      `}
    >
      {/* Error Icon */}
      <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" aria-hidden="true" />

      {/* Error Message */}
      <div className="flex-1">
        {message}
      </div>

      {/* Dismiss Button */}
      <button
        type="button"
        onClick={handleDismiss}
        className="
          flex-shrink-0 p-1 rounded-md
          text-red-400 hover:text-red-300
          hover:bg-red-500/20
          transition-colors duration-150
          focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-500 focus-visible:outline-offset-2
        "
        aria-label="Dismiss error"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};
