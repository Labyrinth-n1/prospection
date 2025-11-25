/**
 * User Status Badge Component
 * Displays a badge indicating whether a user is active or inactive
 */

import { cn } from '@/lib/utils';
import { CheckCircle2, XCircle } from 'lucide-react';

interface UserStatusBadgeProps {
  isActive: boolean;
  className?: string;
  showIcon?: boolean;
}

export function UserStatusBadge({ isActive, className, showIcon = true }: UserStatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium',
        isActive
          ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
          : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
        className
      )}
    >
      {showIcon && (
        isActive ? (
          <CheckCircle2 className="size-3" />
        ) : (
          <XCircle className="size-3" />
        )
      )}
      {isActive ? 'Actif' : 'Inactif'}
    </span>
  );
}
