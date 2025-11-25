/**
 * Client utility functions
 */

import { ClientType, ClientStatus } from '@/domain/entities/client.entity';

/**
 * Get the display label for a client type
 */
export function getClientTypeLabel(type: ClientType | string): string {
  const normalizedType = type?.toUpperCase();
  
  switch (normalizedType) {
    case 'INDIVIDUAL':
      return 'Particulier';
    case 'COMPANY':
      return 'Entreprise';
    default:
      console.warn('Unknown client type:', type);
      return type || 'Non défini';
  }
}

/**
 * Get the display label for a client status
 */
export function getClientStatusLabel(status: ClientStatus | string): string {
  const normalizedStatus = status?.toUpperCase();
  
  switch (normalizedStatus) {
    case 'PROSPECT':
      return 'Prospect';
    case 'ACTIVE':
      return 'Actif';
    case 'INACTIVE':
      return 'Inactif';
    case 'LOST':
      return 'Perdu';
    default:
      console.warn('Unknown client status:', status);
      return status || 'Non défini';
  }
}
