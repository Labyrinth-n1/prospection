import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext';

interface RoleGuardProps {
  children: JSX.Element;
  requiredPermission?: string;
  requiredRole?: string;
}

export const RoleGuard: React.FC<RoleGuardProps> = ({ 
  children, 
  requiredPermission,
  requiredRole 
}) => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // DEVELOPMENT MODE: Bypass permission checks
  // TODO: Remove this in production
  const isDevelopment = import.meta.env.DEV;
  if (isDevelopment) {
    console.log('[DEV] RoleGuard bypassed for:', requiredPermission || requiredRole);
    return children;
  }

  // Check if user has required permission
  if (requiredPermission) {
    const hasPermission = user.permissions?.some(
      (permission: any) => permission.name === requiredPermission
    );
    
    if (!hasPermission) {
      console.warn(`User missing permission: ${requiredPermission}`);
      return <Navigate to="/dashboard" replace />;
    }
  }

  // Check if user has required role
  if (requiredRole) {
    const hasRole = user.roles?.some(
      (role: any) => role.name === requiredRole
    );
    
    if (!hasRole) {
      console.warn(`User missing role: ${requiredRole}`);
      return <Navigate to="/dashboard" replace />;
    }
  }

  return children;
};
