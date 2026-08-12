import React from 'react';
import { useAuth } from '../../hooks/useAuth';
import type { Permission } from '../../utils/permissions';
import { hasPermission } from '../../utils/permissions';

interface CanProps {
  permission: Permission;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export const Can: React.FC<CanProps> = ({ permission, children, fallback = null }) => {
  const { user } = useAuth();
  
  if (hasPermission(user?.role, permission)) {
    return <>{children}</>;
  }
  
  return <>{fallback}</>;
};
