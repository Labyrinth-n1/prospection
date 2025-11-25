/**
 * User Role Badge Component
 * Displays a badge indicating a user's role with appropriate styling
 */

import { cn } from '@/lib/utils';
import { Shield, User, Crown } from 'lucide-react';

interface UserRoleBadgeProps {
  role: string;
  className?: string;
  showIcon?: boolean;
}

export function UserRoleBadge({ role, className, showIcon = true }: UserRoleBadgeProps) {
  // Normalize role name for comparison
  const normalizedRole = role.toLowerCase();

  // Define role variants with colors and icons
  const getRoleVariant = () => {
    if (normalizedRole.includes('admin')) {
      return {
        bg: 'bg-purple-100 dark:bg-purple-900/30',
        text: 'text-purple-700 dark:text-purple-400',
        icon: Crown,
        label: 'Admin',
      };
    }
    if (normalizedRole.includes('manager') || normalizedRole.includes('responsable')) {
      return {
        bg: 'bg-blue-100 dark:bg-blue-900/30',
        text: 'text-blue-700 dark:text-blue-400',
        icon: Shield,
        label: 'Manager',
      };
    }
    if (normalizedRole.includes('agent') || normalizedRole.includes('commercial')) {
      return {
        bg: 'bg-green-100 dark:bg-green-900/30',
        text: 'text-green-700 dark:text-green-400',
        icon: User,
        label: 'Agent',
      };
    }
    // Default for unknown roles
    return {
      bg: 'bg-gray-100 dark:bg-gray-900/30',
      text: 'text-gray-700 dark:text-gray-400',
      icon: User,
      label: role,
    };
  };

  const variant = getRoleVariant();
  const Icon = variant.icon;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium',
        variant.bg,
        variant.text,
        className
      )}
    >
      {showIcon && <Icon className="size-3" />}
      {variant.label}
    </span>
  );
}
