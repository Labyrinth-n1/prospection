import React from 'react';
import { Check, X } from 'lucide-react';

interface PasswordStrengthIndicatorProps {
  password: string;
  showRequirements?: boolean;
}

interface PasswordRequirement {
  label: string;
  test: (password: string) => boolean;
}

const requirements: PasswordRequirement[] = [
  {
    label: 'At least 8 characters',
    test: (pwd) => pwd.length >= 8,
  },
  {
    label: 'Contains uppercase letter',
    test: (pwd) => /[A-Z]/.test(pwd),
  },
  {
    label: 'Contains lowercase letter',
    test: (pwd) => /[a-z]/.test(pwd),
  },
  {
    label: 'Contains number',
    test: (pwd) => /[0-9]/.test(pwd),
  },
  {
    label: 'Contains special character',
    test: (pwd) => /[^A-Za-z0-9]/.test(pwd),
  },
];

/**
 * Calculate password strength based on met criteria
 * @param password - The password to evaluate
 * @returns Object with strength level and count of met criteria
 */
export const calculatePasswordStrength = (password: string): {
  level: 'weak' | 'medium' | 'strong';
  metCount: number;
  totalCount: number;
} => {
  const metCount = requirements.filter((req) => req.test(password)).length;
  const totalCount = requirements.length;

  let level: 'weak' | 'medium' | 'strong';
  if (metCount <= 2) {
    level = 'weak';
  } else if (metCount === 3) {
    level = 'medium';
  } else {
    level = 'strong';
  }

  return { level, metCount, totalCount };
};

/**
 * PasswordStrengthIndicator Component
 * 
 * Visual indicator of password strength with optional requirements checklist.
 * Updates in real-time as the user types.
 * 
 * Strength levels:
 * - Weak (0-2 criteria): Red
 * - Medium (3 criteria): Yellow
 * - Strong (4-5 criteria): Green
 * 
 * @param password - The password to evaluate
 * @param showRequirements - Whether to display the requirements checklist
 */
export const PasswordStrengthIndicator: React.FC<
  PasswordStrengthIndicatorProps
> = ({ password, showRequirements = true }) => {
  const { level, metCount, totalCount } = calculatePasswordStrength(password);

  // Don't show anything if password is empty
  if (!password) {
    return null;
  }

  const strengthConfig = {
    weak: {
      color: 'bg-red-500',
      textColor: 'text-red-400',
      label: 'Weak',
      width: '33.33%',
    },
    medium: {
      color: 'bg-yellow-500',
      textColor: 'text-yellow-400',
      label: 'Medium',
      width: '66.66%',
    },
    strong: {
      color: 'bg-green-500',
      textColor: 'text-green-400',
      label: 'Strong',
      width: '100%',
    },
  };

  const config = strengthConfig[level];

  return (
    <div className="space-y-3" role="region" aria-label="Password strength indicator">
      {/* Strength Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-white/70" id="password-strength-label">Password Strength:</span>
          <span className={`font-semibold ${config.textColor}`} aria-live="polite">
            {config.label}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className={`h-full transition-all duration-300 ${config.color}`}
            style={{ width: config.width }}
            role="progressbar"
            aria-valuenow={metCount}
            aria-valuemin={0}
            aria-valuemax={totalCount}
            aria-label={`Password strength: ${config.label}, ${metCount} of ${totalCount} requirements met`}
            aria-labelledby="password-strength-label"
          />
        </div>
      </div>

      {/* Requirements Checklist */}
      {showRequirements && (
        <div className="space-y-2" role="region" aria-label="Password requirements">
          <p className="text-sm text-white/70" id="password-requirements-label">Password must contain:</p>
          <ul className="space-y-1" role="list" aria-labelledby="password-requirements-label">
            {requirements.map((req, index) => {
              const isMet = req.test(password);
              return (
                <li
                  key={index}
                  className="flex items-center gap-2 text-sm"
                  role="listitem"
                  aria-label={`${req.label}: ${isMet ? 'met' : 'not met'}`}
                >
                  {isMet ? (
                    <Check
                      className="h-4 w-4 flex-shrink-0 text-green-400"
                      aria-hidden="true"
                    />
                  ) : (
                    <X
                      className="h-4 w-4 flex-shrink-0 text-red-400"
                      aria-hidden="true"
                    />
                  )}
                  <span
                    className={
                      isMet ? 'text-green-400' : 'text-white/50'
                    }
                  >
                    {req.label}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
};
