import { ClientStatus } from '@/domain/entities/client.entity';
import { cn } from '@/lib/utils';

interface ClientStatusBadgeProps {
  status: ClientStatus;
  className?: string;
}

export function ClientStatusBadge({ status, className }: ClientStatusBadgeProps) {
  const variants = {
    PROSPECT: {
      bg: 'bg-blue-100 dark:bg-blue-900/30',
      text: 'text-blue-700 dark:text-blue-400',
      label: 'Prospect',
    },
    ACTIVE: {
      bg: 'bg-green-100 dark:bg-green-900/30',
      text: 'text-green-700 dark:text-green-400',
      label: 'Actif',
    },
    INACTIVE: {
      bg: 'bg-gray-100 dark:bg-gray-900/30',
      text: 'text-gray-700 dark:text-gray-400',
      label: 'Inactif',
    },
    LOST: {
      bg: 'bg-red-100 dark:bg-red-900/30',
      text: 'text-red-700 dark:text-red-400',
      label: 'Perdu',
    },
  };

  const variant = variants[status] || variants.INACTIVE;

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        variant.bg,
        variant.text,
        className
      )}
    >
      {variant.label}
    </span>
  );
}
