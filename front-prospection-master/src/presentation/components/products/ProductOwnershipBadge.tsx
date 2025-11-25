import { Badge } from '@/components/ui/badge';
import { ProductOwnershipStatus } from '@/domain/entities/product.entity';

interface ProductOwnershipBadgeProps {
  status: ProductOwnershipStatus;
  className?: string;
}

const statusConfig: Record<
  ProductOwnershipStatus,
  { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }
> = {
  owned_by_us: {
    label: 'Notre produit',
    variant: 'default',
  },
  owned_by_competitor: {
    label: 'Concurrent',
    variant: 'destructive',
  },
  opportunity: {
    label: 'Opportunité',
    variant: 'secondary',
  },
};

export function ProductOwnershipBadge({ status, className }: ProductOwnershipBadgeProps) {
  const config = statusConfig[status];

  return (
    <Badge variant={config.variant} className={className}>
      {config.label}
    </Badge>
  );
}
